import StarRating from './StarRating';
import { getFallbackThumbnail } from '../lib/thumbnails';

function CartItem({ course, onRemove }) {
  return (
    <div className="flex gap-4 p-4 card animate-fade-in">
      <img
        src={getFallbackThumbnail(course)}
        alt={course.title}
        className="w-32 h-20 object-cover rounded-lg flex-shrink-0"
      />
      
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-surface-100 truncate text-sm">
          {course.title}
        </h3>
        <p className="text-xs text-surface-400 mt-1">{course.instructor}</p>
        <div className="flex items-center gap-2 mt-1.5">
          <StarRating rating={course.rating} size="xs" />
          <span className="text-xs text-surface-500">
            ({course.numReviews?.toLocaleString()})
          </span>
        </div>
      </div>

      <div className="flex flex-col items-end justify-between flex-shrink-0">
        <span className="text-brand-400 font-bold text-sm">
          {course.price === 0 ? 'Free' : `₹${course.price.toLocaleString()}`}
        </span>
        <button
          onClick={() => onRemove(course._id)}
          className="text-xs text-red-400 hover:text-red-300 transition-colors font-medium hover:underline"
        >
          Remove
        </button>
      </div>
    </div>
  );
}

export default CartItem;
