import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import Loading from '../components/Loading';
import RegistrationFeeModal from '../components/RegistrationFeeModal';
import PaymentIntegration from '../components/PaymentIntegration';
import { Course, RegistrationFeeStatus } from '../types';
import {
  StarIcon,
  ClockIcon,
  UserIcon,
  CheckCircleIcon,
  PlayIcon,
  ShoppingCartIcon,
  HeartIcon,
  ShareIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline';
import {
  StarIcon as StarIconSolid,
  HeartIcon as HeartIconSolid
} from '@heroicons/react/24/solid';

const CourseDetails: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [registrationFeeStatus, setRegistrationFeeStatus] = useState<RegistrationFeeStatus | null>(null);
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);
  const [showPaymentIntegration, setShowPaymentIntegration] = useState(false);
  const [paymentType, setPaymentType] = useState<'registration' | 'course'>('course');

  const c_id = searchParams.get('c_id');

  useEffect(() => {
    if (!c_id) {
      setError('Course ID is required');
      setLoading(false);
      return;
    }

    const fetchCourse = async () => {
      try {
        setLoading(true);
        const response = await apiService.getCourseById(c_id);
        setCourse(response.data.course);
        setIsEnrolled(response.data.enrollment ? true : false);
      } catch (err: any) {
        console.error('Error fetching course:', err);
        setError('Course not found or failed to load');
      } finally {
        setLoading(false);
      }
    };

    const checkRegistrationFeeStatus = async () => {
      if (isAuthenticated) {
        try {
          const response = await apiService.checkRegistrationFeeStatus();
          setRegistrationFeeStatus(response.data);
        } catch (err: any) {
          console.error('Error checking registration fee status:', err);
        }
      }
    };

    const checkEnrollmentStatus = async () => {
      if (isAuthenticated && c_id) {
        try {
          const response = await apiService.checkEnrollment(c_id);
          setIsEnrolled(response.data.isEnrolled);
        } catch (err: any) {
          console.error('Error checking enrollment status:', err);
        }
      }
    };

    fetchCourse();
    checkRegistrationFeeStatus();
    checkEnrollmentStatus();
  }, [c_id]);

  const formatPrice = (price: number, currency: string = 'INR') => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
    }).format(price);
  };

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    // Check if user has paid registration fee
    if (!registrationFeeStatus?.hasPaidRegistrationFee) {
      setPaymentType('registration');
      setShowPaymentIntegration(true);
      return;
    }

    if (!course?._id) {
      console.error('Course ID not available');
      return;
    }

    // Show payment integration for course enrollment
    setPaymentType('course');
    setShowPaymentIntegration(true);
  };

  const handleRegistrationPaymentSuccess = () => {
    // Refresh registration fee status
    if (isAuthenticated) {
      apiService.checkRegistrationFeeStatus()
        .then(response => {
          setRegistrationFeeStatus(response.data);
          setShowPaymentIntegration(false);
        })
        .catch(err => console.error('Error refreshing registration fee status:', err));
    }
  };

  const handleCoursePaymentSuccess = () => {
    setIsEnrolled(true);
    setShowPaymentIntegration(false);
    // Show success message
    alert('Successfully enrolled in course!');
  };

  const handlePaymentError = (error: string) => {
    alert(`Payment failed: ${error}`);
  };

  const handleWishlist = () => {
    setIsWishlisted(!isWishlisted);
    // Here you would call the wishlist API
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: course?.title,
        text: course?.shortDescription,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      // Show toast notification
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" text="Loading course details..." />
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Course Not Found</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Back
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Course Header */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <span className="inline-block bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-0.5 rounded">
                    {course.category}
                  </span>
                  <h1 className="text-3xl font-bold text-gray-900 mt-2">{course.title}</h1>
                  <p className="text-lg text-gray-600 mt-2">{course.shortDescription}</p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={handleWishlist}
                    className="p-2 text-gray-400 hover:text-red-500"
                  >
                    {isWishlisted ? (
                      <HeartIconSolid className="h-6 w-6 text-red-500" />
                    ) : (
                      <HeartIcon className="h-6 w-6" />
                    )}
                  </button>
                  <button
                    onClick={handleShare}
                    className="p-2 text-gray-400 hover:text-blue-500"
                  >
                    <ShareIcon className="h-6 w-6" />
                  </button>
                </div>
              </div>

              {/* Course Stats */}
              <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600">
                <div className="flex items-center">
                  <StarIconSolid className="h-5 w-5 text-yellow-400 mr-1" />
                  <span>{course.rating.average.toFixed(1)} ({course.rating.count} reviews)</span>
                </div>
                <div className="flex items-center">
                  <UserIcon className="h-5 w-5 mr-1" />
                  <span>{course.enrollmentCount} students</span>
                </div>
                <div className="flex items-center">
                  <ClockIcon className="h-5 w-5 mr-1" />
                  <span>{course.duration}</span>
                </div>
                <div className="flex items-center">
                  <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs">
                    {course.level}
                  </span>
                </div>
              </div>
            </div>

            {/* Course Image */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <img
                src={course.thumbnail}
                alt={course.title}
                className="w-full h-64 object-cover rounded-lg"
              />
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-lg shadow-sm">
              <div className="border-b border-gray-200">
                <nav className="flex space-x-8 px-6">
                  {['overview', 'curriculum', 'reviews'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                        activeTab === tab
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </nav>
              </div>

              <div className="p-6">
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">About This Course</h3>
                      <p className="text-gray-700 leading-relaxed">{course.description}</p>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">What You'll Learn</h3>
                      <ul className="space-y-2">
                        {course.whatYouWillLearn.map((item, index) => (
                          <li key={index} className="flex items-start">
                            <CheckCircleIcon className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                            <span className="text-gray-700">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Requirements</h3>
                      <ul className="space-y-2">
                        {course.requirements.map((req, index) => (
                          <li key={index} className="flex items-start">
                            <span className="text-gray-700">• {req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Course Tags</h3>
                      <div className="flex flex-wrap gap-2">
                        {course.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'curriculum' && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Course Curriculum</h3>
                    <div className="space-y-4">
                      {course.sections.map((section, sectionIndex) => (
                        <div key={section._id} className="border border-gray-200 rounded-lg">
                          <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                            <h4 className="font-medium text-gray-900">{section.title}</h4>
                          </div>
                          <div className="p-4">
                            <div className="space-y-2">
                              {section.lessons.map((lesson, lessonIndex) => (
                                <div key={lesson._id} className="flex items-center justify-between py-2">
                                  <div className="flex items-center">
                                    <PlayIcon className="h-4 w-4 text-gray-400 mr-3" />
                                    <span className="text-gray-700">{lesson.title}</span>
                                  </div>
                                  <span className="text-sm text-gray-500">{lesson.duration}m</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'reviews' && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Student Reviews</h3>
                    {course.reviews.length > 0 ? (
                      <div className="space-y-4">
                        {course.reviews.map((review, index) => (
                          <div key={index} className="border-b border-gray-200 pb-4">
                            <div className="flex items-center mb-2">
                              <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                  <StarIconSolid
                                    key={i}
                                    className={`h-4 w-4 ${
                                      i < review.rating ? 'text-yellow-400' : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="ml-2 text-sm text-gray-600">
                                {new Date(review.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-gray-700">{review.comment}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500">No reviews yet. Be the first to review this course!</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-6">
              {/* Price */}
              <div className="mb-6">
                <div className="flex items-baseline mb-2">
                  <span className="text-3xl font-bold text-gray-900">
                    {formatPrice(course.price, course.currency)}
                  </span>
                  {course.originalPrice && course.originalPrice > course.price && (
                    <span className="text-lg text-gray-500 line-through ml-2">
                      {formatPrice(course.originalPrice, course.currency)}
                    </span>
                  )}
                </div>
                {course.originalPrice && course.originalPrice > course.price && (
                  <div className="text-sm text-green-600 font-medium">
                    Save {formatPrice(course.originalPrice - course.price, course.currency)}!
                  </div>
                )}
              </div>

              {/* Enroll Button */}
              <button
                onClick={handleEnroll}
                disabled={isEnrolled}
                className={`w-full py-3 px-4 rounded-md font-medium text-white mb-4 ${
                  isEnrolled
                    ? 'bg-green-600 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {isEnrolled ? (
                  <div className="flex items-center justify-center">
                    <CheckCircleIcon className="h-5 w-5 mr-2" />
                    Enrolled
                  </div>
                ) : (
                  <div className="flex items-center justify-center">
                    <ShoppingCartIcon className="h-5 w-5 mr-2" />
                    Enroll Now
                  </div>
                )}
              </button>

              {/* Course Info */}
              <div className="space-y-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Duration:</span>
                  <span className="text-gray-900">{course.duration}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Access:</span>
                  <span className="text-gray-900">{course.accessDuration}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Language:</span>
                  <span className="text-gray-900">{course.language}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Level:</span>
                  <span className="text-gray-900 capitalize">{course.level}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Registration Fee Modal */}
      <RegistrationFeeModal
        isOpen={showRegistrationModal}
        onClose={() => setShowRegistrationModal(false)}
        onPaymentSuccess={handleRegistrationPaymentSuccess}
      />

      {/* Payment Integration Modal */}
      {showPaymentIntegration && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  {paymentType === 'registration' ? 'Pay Registration Fee' : 'Enroll in Course'}
                </h2>
                <button
                  onClick={() => setShowPaymentIntegration(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              {paymentType === 'registration' ? (
                <PaymentIntegration
                  courseId="registration"
                  courseTitle="Registration Fee"
                  amount={2000}
                  currency="INR"
                  onPaymentComplete={handleRegistrationPaymentSuccess}
                  onPaymentError={handlePaymentError}
                />
              ) : (
                course && (
                  <PaymentIntegration
                    courseId={course._id}
                    courseTitle={course.title}
                    amount={course.price}
                    currency={course.currency}
                    onPaymentComplete={handleCoursePaymentSuccess}
                    onPaymentError={handlePaymentError}
                  />
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseDetails;
