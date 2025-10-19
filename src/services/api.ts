import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { AuthResponse, User } from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    const baseURL = process.env.REACT_APP_API_URL || 'https://learning-6qal.onrender.com/api';

    
    this.api = axios.create({
      baseURL: baseURL,
      timeout: 10000,
      withCredentials: true, // This ensures cookies are sent with requests
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor - withCredentials: true ensures cookies are sent
    this.api.interceptors.request.use(
      (config) => {
        // withCredentials: true ensures cookies are included in requests
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle token refresh
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        // Handle rate limiting errors
        if (error.response?.status === 429) {
          console.warn('Rate limit exceeded. Please wait before making more requests.');
          return Promise.reject(error);
        }

        // Only try to refresh if this is not a refresh token request itself
        if (error.response?.status === 401 && 
            !originalRequest._retry && 
            !originalRequest.url?.includes('/refresh-token')) {
          originalRequest._retry = true;

          try {
            // Try to refresh token using cookies
            await this.refreshToken();
            return this.api(originalRequest);
          } catch (refreshError) {
            // Refresh failed, don't redirect on initial load
            if (originalRequest.url?.includes('/auth/me')) {
              // This is the initial auth check, just return the error silently
              return Promise.reject(error);
            }
            // For admin routes and course creation, don't auto-redirect - let the component handle it
            if (originalRequest.url?.includes('/admin') || originalRequest.url?.includes('/courses')) {
              return Promise.reject(error);
            }
            // For other requests, redirect to login
            window.location.href = '/login';
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async register(data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role?: string;
  }): Promise<AxiosResponse<AuthResponse>> {
    return this.api.post('/auth/register', data);
  }

  async login(data: { email: string; password: string }): Promise<AxiosResponse<AuthResponse>> {
    return this.api.post('/auth/login', data);
  }

  async refreshToken(): Promise<AxiosResponse<{ message: string }>> {
    return this.api.post('/auth/refresh-token');
  }

  async logout(): Promise<AxiosResponse<{ message: string }>> {
    return this.api.post('/auth/logout');
  }

  async getCurrentUser(): Promise<AxiosResponse<{ user: User }>> {
    return this.api.get('/auth/me');
  }

  async updateProfile(data: any): Promise<AxiosResponse<{ user: User }>> {
    return this.api.put('/auth/profile', data);
  }

  async changePassword(data: { currentPassword: string; newPassword: string }): Promise<AxiosResponse<{ message: string }>> {
    return this.api.put('/auth/change-password', data);
  }

  async forgotPassword(email: string): Promise<AxiosResponse<{ message: string }>> {
    return this.api.post('/auth/forgot-password', { email });
  }

  async resetPassword(token: string, password: string): Promise<AxiosResponse<{ message: string }>> {
    return this.api.post(`/auth/reset-password/${token}`, { password });
  }

  async verifyEmail(token: string): Promise<AxiosResponse<{ message: string }>> {
    return this.api.get(`/auth/verify-email/${token}`);
  }

  async resendVerification(email: string): Promise<AxiosResponse<{ message: string }>> {
    return this.api.post('/auth/resend-verification', { email });
  }

  // Course endpoints
  async getCourses(params?: {
    page?: number;
    limit?: number;
    category?: string;
    level?: string;
    search?: string;
    sortBy?: string;
    sortOrder?: string;
    minPrice?: number;
    maxPrice?: number;
  }): Promise<AxiosResponse<{ courses: any[]; pagination: any }>> {
    return this.api.get('/courses', { params });
  }

  async getCourseById(c_id: string): Promise<AxiosResponse<{ course: any; enrollment: any }>> {
    return this.api.get('/courses/details', { params: { c_id } });
  }

  // Enrollment methods
  async enrollInCourse(c_id: string): Promise<AxiosResponse<{ message: string; enrollment: any }>> {
    return this.api.post('/courses/enroll', {}, { params: { c_id } });
  }

  async checkEnrollment(c_id: string): Promise<AxiosResponse<{ isEnrolled: boolean; enrollment: any }>> {
    return this.api.get('/courses/enrollment-status', { params: { c_id } });
  }

  // Razorpay payment methods
  async createCourseOrderWithMethod(courseId: string, paymentMethod: 'modal' | 'link' | 'qr') {
    return this.api.post('/razorpay/create-course-order', {
      courseId,
      paymentMethod
    });
  }

  async createRegistrationOrderWithMethod(paymentMethod: 'modal' | 'link' | 'qr') {
    return this.api.post('/razorpay/create-registration-order', {
      paymentMethod
    });
  }

  async verifyPayment(paymentData: any) {
    return this.api.post('/razorpay/verify-payment', paymentData);
  }

  async createCourse(data: any): Promise<AxiosResponse<{ course: any }>> {
    return this.api.post('/courses', data);
  }

  async updateCourse(courseId: string, data: any): Promise<AxiosResponse<{ course: any }>> {
    return this.api.put(`/courses/${courseId}`, data);
  }

  async deleteCourse(courseId: string): Promise<AxiosResponse<{ message: string }>> {
    return this.api.delete(`/courses/${courseId}`);
  }

  async uploadThumbnail(file: File): Promise<AxiosResponse<{ thumbnail: string }>> {
    const formData = new FormData();
    formData.append('thumbnail', file);
    return this.api.post('/courses/upload/thumbnail', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  }

  async uploadVideo(file: File): Promise<AxiosResponse<{ video: any }>> {
    const formData = new FormData();
    formData.append('video', file);
    return this.api.post('/courses/upload/video', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  }

  async uploadResource(file: File): Promise<AxiosResponse<{ resource: any }>> {
    const formData = new FormData();
    formData.append('resource', file);
    return this.api.post('/courses/upload/resource', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  }

  async getVideoUrl(courseId: string, lessonId: string): Promise<AxiosResponse<{ videoUrl: string; duration: number; title: string }>> {
    return this.api.get(`/courses/${courseId}/lesson/${lessonId}/video`);
  }

  async getAuthorCourses(authorId: string, params?: any): Promise<AxiosResponse<{ courses: any[]; pagination: any }>> {
    return this.api.get(`/courses/author/${authorId}`, { params });
  }

  async getCourseAnalytics(courseId: string): Promise<AxiosResponse<any>> {
    return this.api.get(`/courses/${courseId}/analytics`);
  }

  // Admin endpoints
  async getAdminStats(): Promise<AxiosResponse<any>> {
    return this.api.get('/admin/stats');
  }

  async getAdminCourses(params?: any): Promise<AxiosResponse<{ courses: any[]; pagination: any }>> {
    return this.api.get('/admin/courses', { params });
  }

  // Enrollment endpoints
  async getEnrollments(params?: any): Promise<AxiosResponse<{ enrollments: any[]; pagination: any }>> {
    return this.api.get('/enrollments', { params });
  }

  async getUserEnrollments(params?: any): Promise<AxiosResponse<{ enrollments: any[]; pagination: any }>> {
    return this.api.get('/enrollments', { params });
  }

  async getEnrollmentById(enrollmentId: string): Promise<AxiosResponse<{ enrollment: any }>> {
    return this.api.get(`/enrollments/${enrollmentId}`);
  }

  async createEnrollment(data: { courseId: string; paymentId: string }): Promise<AxiosResponse<{ enrollment: any }>> {
    return this.api.post('/enrollments', data);
  }

  async updateProgress(enrollmentId: string, data: { lessonId: string; timeSpent?: number }): Promise<AxiosResponse<{ progress: any }>> {
    return this.api.put(`/enrollments/${enrollmentId}/progress`, data);
  }

  async addNote(enrollmentId: string, data: { lessonId: string; content: string }): Promise<AxiosResponse<{ notes: any[] }>> {
    return this.api.post(`/enrollments/${enrollmentId}/notes`, data);
  }

  async getLessonNotes(enrollmentId: string, lessonId: string): Promise<AxiosResponse<{ note: any }>> {
    return this.api.get(`/enrollments/${enrollmentId}/notes/${lessonId}`);
  }

  async rateLesson(enrollmentId: string, data: { lessonId: string; rating: number }): Promise<AxiosResponse<{ ratings: any[] }>> {
    return this.api.post(`/enrollments/${enrollmentId}/rate`, data);
  }

  async requestEnrollmentRefund(enrollmentId: string, reason: string): Promise<AxiosResponse<{ refund: any }>> {
    return this.api.post(`/enrollments/${enrollmentId}/refund`, { reason });
  }

  async getCourseProgress(courseId: string): Promise<AxiosResponse<{ enrollment: any; progress: any }>> {
    return this.api.get(`/enrollments/course/${courseId}/progress`);
  }

  // Payment endpoints
  async createPaymentIntent(courseId: string): Promise<AxiosResponse<{ clientSecret: string; paymentId: string }>> {
    return this.api.post('/payments/create-intent', { courseId });
  }

  async confirmPayment(paymentId: string): Promise<AxiosResponse<{ payment: any; enrollment: any }>> {
    return this.api.post('/payments/confirm', { paymentId });
  }

  async getPaymentHistory(params?: any): Promise<AxiosResponse<{ payments: any[]; pagination: any }>> {
    return this.api.get('/payments/history', { params });
  }

  async getPaymentById(paymentId: string): Promise<AxiosResponse<{ payment: any }>> {
    return this.api.get(`/payments/${paymentId}`);
  }

  async requestRefund(paymentId: string, reason: string): Promise<AxiosResponse<{ refund: any }>> {
    return this.api.post(`/payments/${paymentId}/refund`, { reason });
  }

  async getPaymentStats(params?: any): Promise<AxiosResponse<any>> {
    return this.api.get('/payments/admin/stats', { params });
  }

  // Discussion endpoints
  async getCourseDiscussions(courseId: string, params?: any): Promise<AxiosResponse<{ discussions: any[]; pagination: any }>> {
    return this.api.get(`/discussions/course/${courseId}`, { params });
  }

  async getDiscussionById(discussionId: string): Promise<AxiosResponse<{ discussion: any }>> {
    return this.api.get(`/discussions/${discussionId}`);
  }

  async createDiscussion(courseId: string, data: any): Promise<AxiosResponse<{ discussion: any }>> {
    return this.api.post(`/discussions/course/${courseId}`, data);
  }

  async updateDiscussion(discussionId: string, data: any): Promise<AxiosResponse<{ discussion: any }>> {
    return this.api.put(`/discussions/${discussionId}`, data);
  }

  async deleteDiscussion(discussionId: string): Promise<AxiosResponse<{ message: string }>> {
    return this.api.delete(`/discussions/${discussionId}`);
  }

  async toggleLike(discussionId: string): Promise<AxiosResponse<{ likesCount: number; isLiked: boolean }>> {
    return this.api.post(`/discussions/${discussionId}/like`);
  }

  async togglePin(discussionId: string): Promise<AxiosResponse<{ isPinned: boolean }>> {
    return this.api.post(`/discussions/${discussionId}/pin`);
  }

  async toggleResolved(discussionId: string): Promise<AxiosResponse<{ isResolved: boolean }>> {
    return this.api.post(`/discussions/${discussionId}/resolve`);
  }

  async moderateDiscussion(discussionId: string, reason: string): Promise<AxiosResponse<{ message: string }>> {
    return this.api.post(`/discussions/${discussionId}/moderate`, { reason });
  }

  async searchDiscussions(courseId: string, query: string, params?: any): Promise<AxiosResponse<{ discussions: any[]; pagination: any }>> {
    return this.api.get(`/discussions/search/${courseId}`, { params: { q: query, ...params } });
  }

  async getDiscussionStats(courseId: string): Promise<AxiosResponse<any>> {
    return this.api.get(`/discussions/course/${courseId}/stats`);
  }

  // User endpoints
  async getUsers(params?: any): Promise<AxiosResponse<{ users: any[]; pagination: any }>> {
    return this.api.get('/users', { params });
  }

  async getUserById(userId: string): Promise<AxiosResponse<{ user: any }>> {
    return this.api.get(`/users/${userId}`);
  }

  async updateUser(userId: string, data: any): Promise<AxiosResponse<{ user: any }>> {
    return this.api.put(`/users/${userId}`, data);
  }

  async deactivateUser(userId: string): Promise<AxiosResponse<{ message: string }>> {
    return this.api.put(`/users/${userId}/deactivate`);
  }

  async activateUser(userId: string): Promise<AxiosResponse<{ message: string }>> {
    return this.api.put(`/users/${userId}/activate`);
  }

  async getUserStats(): Promise<AxiosResponse<any>> {
    return this.api.get('/users/admin/stats');
  }

  // Registration Fee methods
  async getRegistrationFeeInfo(): Promise<AxiosResponse<any>> {
    return this.api.get('/registration-fee/info');
  }

  async checkRegistrationFeeStatus(): Promise<AxiosResponse<any>> {
    return this.api.get('/registration-fee/status');
  }

  async payRegistrationFee(data: { paymentMethod: string; amount: number }): Promise<AxiosResponse<any>> {
    return this.api.post('/registration-fee/pay', data);
  }

  // Generic request method
  async request<T = any>(config: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.api.request<T>(config);
  }
}

const apiService = new ApiService();
export default apiService;
