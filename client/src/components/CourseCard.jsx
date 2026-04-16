import { Link } from 'react-router-dom';
import StarRating from './StarRating';
import { getFallbackThumbnail } from '../lib/thumbnails';

function CourseCard({ course }) {
  const formatPrice = (price) => {
    if (price === 0) return 'Free';
    return `₹${price.toLocaleString()}`;
  };

  return (
    <Link to={`/course/${course._id}`} className="group block">
      <div className="card overflow-hidden hover:-translate-y-1 transition-all duration-300">
        {/* Thumbnail */}
        <div className="relative overflow-hidden aspect-video">
          <img
            src={getFallbackThumbnail(course)}
            alt={course.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Level badge */}
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold bg-brand-600/90 text-white backdrop-blur-sm">
            {course.level}
          </span>

          {/* Price badge */}
          <span className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-bold backdrop-blur-sm ${
            course.price === 0
              ? 'bg-emerald-500/90 text-white'
              : 'bg-surface-900/80 text-accent-400'
          }`}>
            {formatPrice(course.price)}
          </span>
        </div>

        {/* Content */}
        <div className="p-4 space-y-2.5">
          <h3 className="font-semibold text-surface-100 line-clamp-2 leading-tight text-sm group-hover:text-brand-400 transition-colors">
            {course.title}
          </h3>
          
          <p className="text-xs text-surface-400 truncate">
            {course.instructor}
          </p>

          <div className="flex items-center gap-2">
            <StarRating rating={course.rating} size="xs" />
            <span className="text-xs text-surface-500">
              ({course.numReviews?.toLocaleString()})
            </span>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-surface-700/50">
            <span className="text-xs text-surface-500">
              {course.duration ? `${course.duration}h` : '—'}
            </span>
            <span className="text-xs text-surface-500">
              {course.enrollments?.toLocaleString()} students
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default CourseCard;
