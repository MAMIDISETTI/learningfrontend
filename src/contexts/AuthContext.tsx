import React, { createContext, useContext, useReducer, useEffect, useState, ReactNode } from 'react';
import { User, AuthState, LoginCredentials, RegisterCredentials } from '../types';
import api from '../services/api';

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'CLEAR_AUTH' }
  | { type: 'UPDATE_USER'; payload: Partial<User> };

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_USER':
      return { ...state, user: action.payload, isAuthenticated: !!action.payload };
    case 'CLEAR_AUTH':
      return {
        user: null,
        isAuthenticated: false,
        isLoading: false,
      };
    case 'UPDATE_USER':
      return {
        ...state,
        user: state.user ? { ...state.user, ...action.payload } : null,
      };
    default:
      return state;
  }
};

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize auth state with debounce
  useEffect(() => {
    if (isInitialized) return;

    const initializeAuth = async (retryCount = 0) => {
      try {
        // Check if user is authenticated by calling the API
        const response = await api.getCurrentUser();
        dispatch({ type: 'SET_USER', payload: response.data.user });
      } catch (error: any) {
        // Handle rate limiting with exponential backoff
        if (error.response?.status === 429 && retryCount < 3) {
          const delay = Math.pow(2, retryCount) * 1000; // 1s, 2s, 4s
          setTimeout(() => initializeAuth(retryCount + 1), delay);
          return;
        }
        // User is not authenticated - this is normal for first visit
        // No need to log this as it's expected behavior
      } finally {
        if (retryCount === 0 || retryCount >= 3) {
          dispatch({ type: 'SET_LOADING', payload: false });
          setIsInitialized(true);
        }
      }
    };

    // Add a small delay to prevent rapid requests
    const timeoutId = setTimeout(() => initializeAuth(), 100);
    return () => clearTimeout(timeoutId);
  }, [isInitialized]);

  const login = async (credentials: LoginCredentials) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await api.login(credentials);
      const { user } = response.data;

      // Tokens are now stored in cookies by the backend
      dispatch({ type: 'SET_USER', payload: user });
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const register = async (credentials: RegisterCredentials) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await api.register(credentials);
      const { user } = response.data;

      // Tokens are now stored in cookies by the backend
      dispatch({ type: 'SET_USER', payload: user });
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      dispatch({ type: 'CLEAR_AUTH' });
    }
  };

  const updateUser = (userData: Partial<User>) => {
    dispatch({ type: 'UPDATE_USER', payload: userData });
  };

  const refreshUser = async () => {
    try {
      const response = await api.getCurrentUser();
      dispatch({ type: 'SET_USER', payload: response.data.user });
    } catch (error) {
      console.error('Failed to refresh user:', error);
      throw error;
    }
  };

  const value: AuthContextType = {
    ...state,
    login,
    register,
    logout,
    updateUser,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
