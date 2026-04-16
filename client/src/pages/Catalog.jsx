import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../lib/api';
import CourseCard from '../components/CourseCard';

const CATEGORIES = ['Web Development', 'Data Science', 'Cloud Computing', 'Business Finance', 'Graphic Design', 'Marketing', 'Musical Instruments', 'Personal Development'];
const LEVELS = ['All Levels', 'Beginner', 'Intermediate', 'Expert'];

function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Filters from URL
  const search = searchParams.get('search') || '';
  const selectedCategories = searchParams.get('category')?.split(',').filter(Boolean) || [];
  const selectedLevel = searchParams.get('level') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const page = parseInt(searchParams.get('page') || '1');
  const sort = searchParams.get('sort') || 'enrollments';

  const [searchInput, setSearchInput] = useState(search);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (selectedCategories.length > 0) params.set('category', selectedCategories.join(','));
      if (selectedLevel) params.set('level', selectedLevel);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      params.set('page', page.toString());
      params.set('limit', '12');
      params.set('sort', sort);
      params.set('order', 'desc');

      const res = await api.get(`/api/courses?${params.toString()}`);
      setCourses(res.data.courses);
      setTotalPages(res.data.totalPages);
      setTotal(res.data.total);
    } catch (err) {
      console.error('Fetch courses error:', err);
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategories.join(','), selectedLevel, minPrice, maxPrice, page, sort]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== search) {
        const params = new URLSearchParams(searchParams);
        if (searchInput) {
          params.set('search', searchInput);
        } else {
          params.delete('search');
        }
        params.set('page', '1');
        setSearchParams(params);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const updateFilter = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set('page', '1');
    setSearchParams(params);
  };

  const toggleCategory = (cat) => {
    const current = selectedCategories.includes(cat)
      ? selectedCategories.filter(c => c !== cat)
      : [...selectedCategories, cat];
    
    updateFilter('category', current.join(','));
  };

  const goToPage = (p) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', p.toString());
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-surface-100 mb-2">Course Catalog</h1>
          <p className="text-surface-400">
            {total > 0 ? `${total.toLocaleString()} courses found` : 'Explore our courses'}
          </p>
        </div>

        <div className="flex gap-8">
          {/* Sidebar Filters */}
          <aside className="hidden lg:block w-64 flex-shrink-0 space-y-6">
            {/* Search */}
            <div>
              <label className="block text-sm font-semibold text-surface-300 mb-2">Search</label>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search courses..."
                className="input-field !py-2.5 text-sm"
                id="catalog-search"
              />
            </div>

            {/* Categories */}
            <div>
              <label className="block text-sm font-semibold text-surface-300 mb-3">Category</label>
              <div className="space-y-2">
                {CATEGORIES.map(cat => (
                  <label key={cat} className="flex items-center gap-2.5 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(cat)}
                      onChange={() => toggleCategory(cat)}
                      className="w-4 h-4 rounded border-surface-600 bg-surface-800 text-brand-500 focus:ring-brand-500 focus:ring-offset-0"
                    />
                    <span className="text-sm text-surface-400 group-hover:text-surface-200 transition-colors">
                      {cat}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Level */}
            <div>
              <label className="block text-sm font-semibold text-surface-300 mb-3">Level</label>
              <div className="space-y-2">
                <label className="flex items-center gap-2.5 cursor-pointer group">
                  <input
                    type="radio"
                    name="level"
                    checked={selectedLevel === ''}
                    onChange={() => updateFilter('level', '')}
                    className="w-4 h-4 border-surface-600 bg-surface-800 text-brand-500 focus:ring-brand-500"
                  />
                  <span className="text-sm text-surface-400 group-hover:text-surface-200 transition-colors">All</span>
                </label>
                {LEVELS.map(level => (
                  <label key={level} className="flex items-center gap-2.5 cursor-pointer group">
                    <input
                      type="radio"
                      name="level"
                      checked={selectedLevel === level}
                      onChange={() => updateFilter('level', level)}
                      className="w-4 h-4 border-surface-600 bg-surface-800 text-brand-500 focus:ring-brand-500"
                    />
                    <span className="text-sm text-surface-400 group-hover:text-surface-200 transition-colors">{level}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <label className="block text-sm font-semibold text-surface-300 mb-3">Price Range</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={minPrice}
                  onChange={(e) => updateFilter('minPrice', e.target.value)}
                  placeholder="Min"
                  className="input-field !py-2 text-sm w-full"
                  min="0"
                />
                <span className="text-surface-500">—</span>
                <input
                  type="number"
                  value={maxPrice}
                  onChange={(e) => updateFilter('maxPrice', e.target.value)}
                  placeholder="Max"
                  className="input-field !py-2 text-sm w-full"
                  min="0"
                />
              </div>
            </div>

            {/* Sort */}
            <div>
              <label className="block text-sm font-semibold text-surface-300 mb-2">Sort By</label>
              <select
                value={sort}
                onChange={(e) => updateFilter('sort', e.target.value)}
                className="input-field !py-2.5 text-sm"
              >
                <option value="enrollments">Most Popular</option>
                <option value="rating">Highest Rated</option>
                <option value="price">Price</option>
                <option value="createdAt">Newest</option>
              </select>
            </div>
          </aside>

          {/* Course Grid */}
          <div className="flex-1">
            {/* Mobile search */}
            <div className="lg:hidden mb-6">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search courses..."
                className="input-field"
                id="catalog-search-mobile"
              />
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="animate-pulse">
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
            ) : courses.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <svg className="w-16 h-16 text-surface-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-lg font-semibold text-surface-300 mb-1">No courses found</h3>
                <p className="text-sm text-surface-500">Try adjusting your filters or search terms</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {courses.map((course) => (
                    <CourseCard key={course._id} course={course} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-10">
                    <button
                      onClick={() => goToPage(page - 1)}
                      disabled={page === 1}
                      className="px-3 py-2 rounded-lg bg-surface-800 border border-surface-700 text-sm text-surface-400 hover:bg-surface-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      Previous
                    </button>
                    {(() => {
                      const pages = [];
                      const addPage = (p) => {
                        if (!pages.includes(p) && p >= 1 && p <= totalPages) pages.push(p);
                      };
                      // Always show first page
                      addPage(1);
                      // Pages around current
                      for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
                        addPage(i);
                      }
                      // Always show last page
                      if (totalPages > 1) addPage(totalPages);
                      pages.sort((a, b) => a - b);

                      const elements = [];
                      pages.forEach((p, idx) => {
                        // Add ellipsis if gap > 1
                        if (idx > 0 && p - pages[idx - 1] > 1) {
                          elements.push(
                            <span key={`ellipsis-${p}`} className="w-10 h-10 flex items-center justify-center text-surface-500 text-sm">
                              …
                            </span>
                          );
                        }
                        elements.push(
                          <button
                            key={p}
                            onClick={() => goToPage(p)}
                            className={`w-10 h-10 rounded-lg text-sm font-medium transition-all ${
                              p === page
                                ? 'bg-brand-600 text-white shadow-glow'
                                : 'bg-surface-800 border border-surface-700 text-surface-400 hover:bg-surface-700'
                            }`}
                          >
                            {p}
                          </button>
                        );
                      });
                      return elements;
                    })()}
                    <button
                      onClick={() => goToPage(page + 1)}
                      disabled={page === totalPages}
                      className="px-3 py-2 rounded-lg bg-surface-800 border border-surface-700 text-sm text-surface-400 hover:bg-surface-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Catalog;
