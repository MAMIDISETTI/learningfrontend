import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import CourseCard from '../components/CourseCard';
import Loading from '../components/Loading';
import RegistrationFeeModal from '../components/RegistrationFeeModal';
import apiService from '../services/api';
import { Course, RegistrationFeeStatus } from '../types';
import {
  BookOpenIcon,
  UsersIcon,
  StarIcon,
  PlayIcon,
} from '@heroicons/react/24/outline';

const Home: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const [featuredCourses, setFeaturedCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [registrationFeeStatus, setRegistrationFeeStatus] = useState<RegistrationFeeStatus | null>(null);
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);

  // Fetch courses from API
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        const response = await apiService.getCourses({ limit: 3 });
        setFeaturedCourses(response.data.courses || []);
      } catch (err: any) {
        console.error('Error fetching courses:', err);
        setError('Failed to load courses. Please try again later.');
        // Fallback to empty array if API fails
        setFeaturedCourses([]);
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

    fetchCourses();
    checkRegistrationFeeStatus();
  }, [isAuthenticated]);

  const features = [
    {
      icon: BookOpenIcon,
      title: 'Expert-Led Courses',
      description: 'Learn from industry experts with years of real-world experience',
    },
    {
      icon: UsersIcon,
      title: 'Interactive Learning',
      description: 'Engage with hands-on projects and peer collaboration',
    },
    {
      icon: StarIcon,
      title: 'Certification',
      description: 'Earn certificates upon course completion to boost your career',
    },
    {
      icon: PlayIcon,
      title: 'Lifetime Access',
      description: 'Keep access to course materials and updates forever',
    },
  ];

  const stats = [
    { number: '10,000+', label: 'Students Enrolled' },
    { number: '500+', label: 'Courses Available' },
    { number: '4.9/5', label: 'Average Rating' },
    { number: '50+', label: 'Expert Authors' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-purple-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Learn Without Limits
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100">
              Master new skills with our comprehensive online courses
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/courses"
                className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
              >
                Browse Courses
              </Link>
              {!isAuthenticated && (
                <Link
                  to="/register"
                  className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
                >
                  Get Started Free
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Registration Fee Notice */}
      {isAuthenticated && !registrationFeeStatus?.hasPaidRegistrationFee && (
        <section className="py-8 bg-yellow-50 border-b border-yellow-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-yellow-100 border border-yellow-300 rounded-lg p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-8 w-8 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-yellow-800">
                      Complete Your Registration
                    </h3>
                    <p className="text-yellow-700">
                      Pay a one-time ₹699 registration fee to unlock course purchases and full platform access.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowRegistrationModal(true)}
                  className="bg-yellow-600 text-white px-6 py-2 rounded-md font-medium hover:bg-yellow-700 transition-colors"
                >
                  Pay Registration Fee
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Stats Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-blue-600 mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Courses Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Featured Courses
            </h2>
            <p className="text-xl text-gray-600">
              Discover our most popular courses and start your learning journey today
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center">
              <Loading size="lg" text="Loading courses..." />
            </div>
          ) : error ? (
            <div className="text-center">
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md max-w-md mx-auto">
                {error}
              </div>
            </div>
          ) : featuredCourses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredCourses.map((course) => (
                <CourseCard key={course._id} course={course} />
              ))}
            </div>
          ) : (
            <div className="text-center">
              <div className="text-gray-500 text-lg">
                No courses available at the moment.
              </div>
            </div>
          )}

          <div className="text-center mt-12">
            <Link
              to="/courses"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              View All Courses
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Our Platform?
            </h2>
            <p className="text-xl text-gray-600">
              We provide the best learning experience with cutting-edge technology
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Start Learning?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of students who are already advancing their careers
          </p>
          {!isAuthenticated ? (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
              >
                Sign Up Now
              </Link>
              <Link
                to="/login"
                className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
              >
                Sign In
              </Link>
            </div>
          ) : (
            <Link
              to="/dashboard"
              className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors inline-block"
            >
              Go to Dashboard
            </Link>
          )}
        </div>
      </section>

      {/* Registration Fee Modal */}
      <RegistrationFeeModal
        isOpen={showRegistrationModal}
        onClose={() => setShowRegistrationModal(false)}
        onPaymentSuccess={() => {
          // Refresh registration fee status
          if (isAuthenticated) {
            apiService.checkRegistrationFeeStatus()
              .then(response => setRegistrationFeeStatus(response.data))
              .catch(err => console.error('Error refreshing registration fee status:', err));
          }
        }}
      />
    </div>
  );
};

export default Home;