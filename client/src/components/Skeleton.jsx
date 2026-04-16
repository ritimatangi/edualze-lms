function CourseCardSkeleton() {
  return (
    <div className="skeleton rounded-xl overflow-hidden">
      <div className="h-[160px] bg-surface-700/50" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-surface-700/50 rounded w-3/4 skeleton" />
        <div className="h-3 bg-surface-700/50 rounded w-1/2 skeleton" />
        <div className="h-3 bg-surface-700/50 rounded w-1/3 skeleton" />
        <div className="flex items-center justify-between pt-2">
          <div className="h-2 bg-surface-700/50 rounded w-16 skeleton" />
          <div className="h-2 bg-surface-700/50 rounded w-20 skeleton" />
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="card p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-surface-700/50 skeleton" />
              <div className="space-y-2 flex-1">
                <div className="h-6 bg-surface-700/50 rounded w-12 skeleton" />
                <div className="h-3 bg-surface-700/50 rounded w-20 skeleton" />
              </div>
            </div>
          </div>
        ))}
      </div>
      {/* Course grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {[...Array(4)].map((_, i) => (
          <CourseCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="pt-20 min-h-screen animate-pulse">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="h-8 bg-surface-800 rounded w-2/3 mb-4 skeleton" />
        <div className="h-4 bg-surface-800 rounded w-1/3 mb-8 skeleton" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="h-[300px] bg-surface-800 rounded-xl skeleton" />
            <div className="h-4 bg-surface-800 rounded w-full skeleton" />
            <div className="h-4 bg-surface-800 rounded w-3/4 skeleton" />
          </div>
          <div className="h-[300px] bg-surface-800 rounded-xl skeleton" />
        </div>
      </div>
    </div>
  );
}

export { CourseCardSkeleton, DashboardSkeleton, DetailSkeleton };
