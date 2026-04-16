function StarRating({ rating = 0, size = 'sm', interactive = false, onChange }) {
  const stars = [1, 2, 3, 4, 5];
  const sizeClasses = {
    xs: 'w-3 h-3',
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const handleClick = (value) => {
    if (interactive && onChange) {
      onChange(value);
    }
  };

  return (
    <div className="flex items-center gap-0.5">
      {stars.map((star) => {
        const filled = star <= Math.floor(rating);
        const partial = star === Math.ceil(rating) && rating % 1 !== 0;
        
        return (
          <button
            key={star}
            type="button"
            onClick={() => handleClick(star)}
            className={`${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'} transition-transform`}
            disabled={!interactive}
          >
            <svg
              className={`${sizeClasses[size]} ${
                filled
                  ? 'text-amber-400'
                  : partial
                  ? 'text-amber-400'
                  : 'text-surface-600'
              }`}
              fill={filled ? 'currentColor' : partial ? 'currentColor' : 'none'}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {partial ? (
                <>
                  <defs>
                    <linearGradient id={`partial-${star}`}>
                      <stop offset={`${(rating % 1) * 100}%`} stopColor="currentColor" />
                      <stop offset={`${(rating % 1) * 100}%`} stopColor="transparent" />
                    </linearGradient>
                  </defs>
                  <path
                    fill={`url(#partial-${star})`}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
                  />
                </>
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
                />
              )}
            </svg>
          </button>
        );
      })}
      {!interactive && (
        <span className="ml-1 text-xs text-surface-400 font-medium">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}

export default StarRating;
