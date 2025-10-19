import React from 'react';
import { Link } from 'react-router-dom';
import { StarIcon, ClockIcon, UserIcon } from '@heroicons/react/24/solid';
import { Course } from '../types';

interface CourseCardProps {
  course: Course;
  showInstructor?: boolean;
}

const CourseCard: React.FC<CourseCardProps> = ({ course, showInstructor = true }) => {
  const formatPrice = (price: number, currency: string = 'INR') => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
    }).format(price);
  };

  const formatDuration = (hours: number) => {
    if (hours < 1) {
      return `${Math.round(hours * 60)}m`;
    }
    return `${hours}h`;
  };

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden">
      {/* Course Thumbnail */}
      <div className="relative">
        <img
          src={course.thumbnail}
          alt={course.title}
          className="w-full h-48 object-cover"
        />
        {course.originalPrice && course.originalPrice > course.price && (
          <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded text-sm font-semibold">
            {Math.round(((course.originalPrice - course.price) / course.originalPrice) * 100)}% OFF
          </div>
        )}
        <div className="absolute top-2 right-2 bg-black bg-opacity-75 text-white px-2 py-1 rounded text-sm">
          {course.level}
        </div>
      </div>

      {/* Course Content */}
      <div className="p-4">
        {/* Category */}
        <div className="text-sm text-primary-600 font-medium mb-2">
          {course.category}
        </div>

        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
          {course.title}
        </h3>

        {/* Description */}
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {course.shortDescription}
        </p>

        {/* Author - Hide for all courses since we removed instructor role */}
        {false && showInstructor && (
          <div className="flex items-center mb-3">
            <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center mr-2">
              {course.author_id.avatar ? (
                <img
                  src={course.author_id.avatar}
                  alt={course.author_id.firstName}
                  className="w-6 h-6 rounded-full object-cover"
                />
              ) : (
                <UserIcon className="w-4 h-4 text-gray-600" />
              )}
            </div>
            <span className="text-sm text-gray-600">
              {course.author_id.firstName} {course.author_id.lastName}
            </span>
          </div>
        )}

        {/* Course Stats */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center">
            <StarIcon className="w-4 h-4 text-yellow-400 fill-current" />
            <span className="text-sm text-gray-600 ml-1">
              {course.rating.average.toFixed(1)} ({course.rating.count})
            </span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <ClockIcon className="w-4 h-4 mr-1" />
            {formatDuration(course.duration)}
          </div>
        </div>

        {/* Tags */}
        {course.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {course.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded"
              >
                {tag}
              </span>
            ))}
            {course.tags.length > 3 && (
              <span className="text-gray-500 text-xs">
                +{course.tags.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Price and Action */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-lg font-bold text-gray-900">
              {formatPrice(course.price, course.currency)}
            </span>
            {course.originalPrice && course.originalPrice > course.price && (
              <span className="text-sm text-gray-500 line-through">
                {formatPrice(course.originalPrice, course.currency)}
              </span>
            )}
          </div>
          <Link
            to={`/course?c_id=${course._id}`}
            className="bg-primary-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-primary-700 transition-colors"
          >
            View Course
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
