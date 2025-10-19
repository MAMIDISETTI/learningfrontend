// User types
export interface User {
  _id: string; // Now using UUID string instead of ObjectId
  firstName: string;
  lastName: string;
  email: string;
  role: 'student' | 'admin' | 'beta';
  author_id: string; // Required for all users
  avatar?: string;
  isActive: boolean;
  hasPaidRegistrationFee: boolean;
  registrationFeePaidAt?: string;
  profile: {
    bio?: string;
    website?: string;
    location?: string;
    socialLinks: {
      linkedin?: string;
      twitter?: string;
      github?: string;
    };
  };
  createdAt: string;
  updatedAt: string;
}

// Course types
export interface Course {
  _id: string;
  title: string;
  description: string;
  shortDescription: string;
  author_id: User;
  price: number;
  originalPrice?: number;
  currency: string;
  thumbnail: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: number;
  accessDuration: number;
  language: string;
  tags: string[];
  requirements: string[];
  whatYouWillLearn: string[];
  sections: CourseSection[];
  status: 'draft' | 'published' | 'archived';
  isPublished: boolean;
  publishedAt?: string;
  enrollmentCount: number;
  rating: {
    average: number;
    count: number;
  };
  reviews: CourseReview[];
  resources: CourseResource[];
  createdAt: string;
  updatedAt: string;
}

export interface CourseSection {
  _id: string;
  title: string;
  description?: string;
  order: number;
  lessons: CourseLesson[];
}

export interface CourseLesson {
  _id: string;
  title: string;
  description?: string;
  type: 'video' | 'text' | 'quiz' | 'assignment';
  content: {
    videoUrl?: string;
    videoDuration?: number;
    textContent?: string;
    quiz?: {
      questions: QuizQuestion[];
    };
    assignment?: {
      instructions: string;
      dueDate?: string;
      maxScore: number;
    };
  };
  order: number;
  isPreview: boolean;
  duration: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export interface CourseResource {
  title: string;
  type: 'pdf' | 'doc' | 'zip' | 'link';
  url: string;
  size?: number;
}

export interface CourseReview {
  user: User;
  rating: number;
  comment?: string;
  createdAt: string;
}

// Enrollment types
export interface Enrollment {
  _id: string;
  user: string;
  course: Course;
  payment: string;
  status: 'pending' | 'active' | 'expired' | 'cancelled' | 'refunded';
  startDate: string;
  expiryDate: string;
  progress: {
    completedLessons: CompletedLesson[];
    completedSections: CompletedSection[];
    lastAccessedLesson?: string;
    lastAccessedAt?: string;
    totalTimeSpent: number;
    completionPercentage: number;
  };
  certificate: {
    issued: boolean;
    issuedAt?: string;
    certificateUrl?: string;
    certificateId?: string;
  };
  notes: LessonNote[];
  ratings: LessonRating[];
  refund: {
    requested: boolean;
    requestedAt?: string;
    reason?: string;
    status: 'pending' | 'approved' | 'rejected' | 'processed';
    processedAt?: string;
    refundAmount?: number;
    refundReason?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CompletedLesson {
  lessonId: string;
  completedAt: string;
  timeSpent: number;
}

export interface CompletedSection {
  sectionId: string;
  completedAt: string;
}

export interface LessonNote {
  lessonId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface LessonRating {
  lessonId: string;
  rating: number;
  createdAt: string;
}

// Payment types
export interface Payment {
  _id: string;
  user: string;
  course: Course;
  amount: number;
  currency: string;
  paymentMethod: 'stripe' | 'razorpay' | 'paypal' | 'bank_transfer';
  paymentGateway: {
    provider: 'stripe' | 'razorpay' | 'paypal';
    transactionId: string;
    paymentIntentId?: string;
    orderId?: string;
    gatewayResponse?: any;
  };
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'refunded' | 'partially_refunded';
  paymentDetails: {
    cardLast4?: string;
    cardBrand?: string;
    paymentMethodId?: string;
    billingAddress?: {
      line1?: string;
      line2?: string;
      city?: string;
      state?: string;
      postalCode?: string;
      country?: string;
    };
  };
  discount: {
    code?: string;
    amount: number;
    percentage: number;
  };
  tax: {
    amount: number;
    rate: number;
    country?: string;
  };
  totalAmount: number;
  refund: {
    requested: boolean;
    requestedAt?: string;
    reason?: string;
    status: 'pending' | 'approved' | 'rejected' | 'processed';
    processedAt?: string;
    refundAmount?: number;
    refundId?: string;
    refundReason?: string;
  };
  failureReason?: string;
  processedAt?: string;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

// Discussion types
export interface Discussion {
  _id: string;
  course: string;
  user: User;
  parentComment?: string;
  content: string;
  lessonId?: string;
  sectionId?: string;
  type: 'question' | 'discussion' | 'announcement' | 'help';
  status: 'active' | 'closed' | 'archived' | 'deleted';
  isPinned: boolean;
  isResolved: boolean;
  likes: DiscussionLike[];
  replies: string[];
  attachments: DiscussionAttachment[];
  mentions: DiscussionMention[];
  tags: string[];
  viewCount: number;
  lastActivity: string;
  moderation: {
    isModerated: boolean;
    moderatedBy?: string;
    moderatedAt?: string;
    moderationReason?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface DiscussionLike {
  user: string;
  createdAt: string;
}

export interface DiscussionAttachment {
  filename: string;
  url: string;
  type: string;
  size?: number;
}

export interface DiscussionMention {
  user: string;
  mentionedAt: string;
}

// API Response types
export interface ApiResponse<T> {
  message: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    current: number;
    pages: number;
    total: number;
  };
}

// Auth types
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role?: 'student' | 'admin' | 'beta';
}

export interface AuthResponse {
  message: string;
  user: User;
  accessToken: string;
  refreshToken: string;
}

// Form types
export interface CourseFormData {
  title: string;
  description: string;
  shortDescription: string;
  price: number;
  originalPrice?: number;
  currency: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: number;
  accessDuration: number;
  language: string;
  tags: string[];
  requirements: string[];
  whatYouWillLearn: string[];
}

export interface ProfileFormData {
  firstName: string;
  lastName: string;
  bio?: string;
  website?: string;
  location?: string;
  socialLinks: {
    linkedin?: string;
    twitter?: string;
    github?: string;
  };
}

// Filter types
export interface CourseFilters {
  category?: string;
  level?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Dashboard types
export interface DashboardStats {
  totalCourses: number;
  totalEnrollments: number;
  totalRevenue: number;
  averageRating: number;
  recentEnrollments: Enrollment[];
  topCourses: Course[];
}


export interface CourseAnalytics {
  courseId: string;
  title: string;
  enrollmentCount: number;
  averageCompletion: number;
  revenue: number;
  rating: number;
}

// Video player types
export interface VideoPlayerProps {
  videoUrl: string;
  title: string;
  duration?: number;
  onTimeUpdate?: (currentTime: number) => void;
  onComplete?: () => void;
}

// Registration Fee types
export interface RegistrationFee {
  amount: number;
  currency: string;
  description: string;
  features: string[];
}

export interface RegistrationFeeStatus {
  hasPaidRegistrationFee: boolean;
  registrationFeePaidAt?: string;
  canPurchaseCourses: boolean;
}

// Notification types
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}
