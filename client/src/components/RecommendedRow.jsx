import { useRef } from 'react';
import CourseCard from './CourseCard';

function RecommendedRow({ title, courses, loading }) {
  const scrollRef = useRef(null);

  const scroll = (direction) => {
    const container = scrollRef.current;
    if (container) {
      const scrollAmount = 320;
      container.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  if (loading) {
    return (
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-surface-100">{title}</h2>
        <div className="flex gap-4 overflow-hidden">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="min-w-[272px] animate-pulse">
              <div className="bg-surface-800 rounded-xl overflow-hidden">
                <div className="h-[153px] bg-surface-700" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-surface-700 rounded w-3/4" />
                  <div className="h-3 bg-surface-700 rounded w-1/2" />
                  <div className="h-3 bg-surface-700 rounded w-1/3" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!courses || courses.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-surface-100">{title}</h2>
        <div className="flex gap-2">
          <button
            onClick={() => scroll('left')}
            className="p-2 rounded-full bg-surface-800 border border-surface-700 hover:bg-surface-700 hover:border-surface-600 transition-all text-surface-400 hover:text-surface-200"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={() => scroll('right')}
            className="p-2 rounded-full bg-surface-800 border border-surface-700 hover:bg-surface-700 hover:border-surface-600 transition-all text-surface-400 hover:text-surface-200"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide scroll-smooth"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {courses.map((course) => (
          <div key={course._id} className="min-w-[272px] max-w-[272px] flex-shrink-0">
            <CourseCard course={course} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default RecommendedRow;
