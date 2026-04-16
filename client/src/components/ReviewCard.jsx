import StarRating from './StarRating';

function ReviewCard({ review }) {
  const date = new Date(review.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  return (
    <div className="p-4 bg-surface-800/50 border border-surface-700/50 rounded-xl space-y-3 animate-fade-in">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white text-sm font-bold">
            {review.userId?.name?.charAt(0)?.toUpperCase() || '?'}
          </div>
          <div>
            <p className="text-sm font-semibold text-surface-200">
              {review.userId?.name || 'Anonymous'}
            </p>
            <p className="text-xs text-surface-500">{date}</p>
          </div>
        </div>
        <StarRating rating={review.rating} size="xs" />
      </div>
      
      {review.comment && (
        <p className="text-sm text-surface-300 leading-relaxed">
          {review.comment}
        </p>
      )}
    </div>
  );
}

export default ReviewCard;
