import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import useAuthStore from '../store/authStore';
import useCartStore from '../store/cartStore';
import StarRating from '../components/StarRating';
import ReviewCard from '../components/ReviewCard';
import { DetailSkeleton } from '../components/Skeleton';
import { getFallbackThumbnail } from '../lib/thumbnails';

function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const { addToCart, items: cartItems } = useCartStore();
  const [course, setCourse] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [enrolled, setEnrolled] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);
  const [cartMessage, setCartMessage] = useState('');

  // Review form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const isInCart = cartItems.some(item => item._id === id);

  useEffect(() => {
    const fetchCourse = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/api/courses/${id}`);
        setCourse(res.data.course);
        setReviews(res.data.reviews || []);
      } catch (err) {
        console.error('Fetch course error:', err);
      } finally {
        setLoading(false);
      }
    };

    const checkEnrollment = async () => {
      if (!isAuthenticated) return;
      try {
        const res = await api.get('/api/enroll/my');
        const isEnrolled = res.data.enrollments.some(e => e.course?._id === id);
        setEnrolled(isEnrolled);
      } catch (err) {
        // ignore
      }
    };

    fetchCourse();
    checkEnrollment();

    // Log view interaction for recommendation engine
    if (isAuthenticated) {
      api.post(`/api/interactions/view/${id}`).catch(() => {});
    }
  }, [id, isAuthenticated]);

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setEnrolling(true);
    try {
      await api.post(`/api/enroll/${id}`);
      setEnrolled(true);
    } catch (err) {
      setCartMessage(err.response?.data?.message || 'Enrollment failed');
      setTimeout(() => setCartMessage(''), 3000);
    } finally {
      setEnrolling(false);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setCartLoading(true);
    setCartMessage('');
    const result = await addToCart(id);
    if (result.success) {
      setCartMessage('Added to cart!');
    } else {
      setCartMessage(result.message);
    }
    setCartLoading(false);
    setTimeout(() => setCartMessage(''), 3000);
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setEnrolling(true);
    try {
      // Add to cart if not already there, then go to checkout
      if (!isInCart) {
        await addToCart(id);
      }
      navigate('/checkout');
    } catch (err) {
      setCartMessage('Failed to proceed. Please try again.');
      setTimeout(() => setCartMessage(''), 3000);
    } finally {
      setEnrolling(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setReviewLoading(true);
    setReviewError('');
    try {
      const res = await api.post(`/api/reviews/${id}`, {
        rating: reviewRating,
        comment: reviewComment
      });
      setReviews(prev => [res.data, ...prev]);
      setReviewComment('');
      setReviewRating(5);
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) {
    return <DetailSkeleton />;
  }

  if (!course) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <p className="text-surface-400 text-lg">Course not found</p>
      </div>
    );
  }

  return (
    <div className="pt-16 min-h-screen">
      {/* Hero */}
      <div className="bg-gradient-to-r from-surface-900 via-surface-800 to-surface-900 border-b border-surface-700/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-1">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-brand-600/20 text-brand-400 border border-brand-600/30 mb-4">
                {course.category}
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold text-surface-100 mb-3 leading-tight" id="course-title">
                {course.title}
              </h1>
              <p className="text-surface-400 mb-4 leading-relaxed">{course.description}</p>

              <div className="flex flex-wrap items-center gap-4 text-sm mb-4">
                <div className="flex items-center gap-1.5">
                  <StarRating rating={course.rating} size="sm" />
                  <span className="text-surface-400">({course.numReviews?.toLocaleString()} reviews)</span>
                </div>
                <span className="text-surface-500">•</span>
                <span className="text-surface-400">{course.enrollments?.toLocaleString()} students</span>
                <span className="text-surface-500">•</span>
                <span className="text-surface-400">{course.duration}h total</span>
                {course.lessons?.length > 0 && (
                  <>
                    <span className="text-surface-500">•</span>
                    <span className="text-surface-400">{course.lessons.length} lessons</span>
                  </>
                )}
              </div>

              <p className="text-sm text-surface-500">
                Created by <span className="text-brand-400 font-medium">{course.instructor}</span>
              </p>
            </div>

            {/* Pricing Card */}
            <div className="lg:w-80 flex-shrink-0">
              <div className="card p-6 space-y-4 sticky top-24">
                <img
                  src={getFallbackThumbnail(course)}
                  alt={course.title}
                  className="w-full rounded-lg aspect-video object-cover"
                />

                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-surface-100">
                    {course.price === 0 ? 'Free' : `₹${course.price.toLocaleString()}`}
                  </span>
                </div>

                {enrolled ? (
                  <button
                    onClick={() => navigate(`/learn/${id}`)}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                    id="go-to-course-btn"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Start Learning
                  </button>
                ) : course.price === 0 ? (
                  /* ── Free Course ── */
                  <button
                    onClick={handleEnroll}
                    disabled={enrolling}
                    className="btn-gradient w-full !py-3 flex items-center justify-center gap-2"
                    id="enroll-now-btn"
                  >
                    {enrolling ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        Enroll for Free
                      </>
                    )}
                  </button>
                ) : (
                  /* ── Paid Course ── */
                  <div className="space-y-2">
                    {/* Buy Now — add to cart + go to checkout */}
                    <button
                      onClick={handleBuyNow}
                      disabled={enrolling}
                      className="btn-gradient w-full !py-3 flex items-center justify-center gap-2"
                      id="buy-now-btn"
                    >
                      {enrolling ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                          Buy Now — ₹{course.price.toLocaleString()}
                        </>
                      )}
                    </button>

                    {/* Add to Cart */}
                    {isInCart ? (
                      <button disabled className="w-full bg-surface-700 text-surface-400 font-semibold py-3 rounded-lg cursor-not-allowed text-sm">
                        Already in cart
                      </button>
                    ) : (
                      <button
                        onClick={handleAddToCart}
                        disabled={cartLoading}
                        className="btn-secondary w-full !py-2.5 flex items-center justify-center gap-2 text-sm"
                        id="add-to-cart-btn"
                      >
                        {cartLoading ? (
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          <>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
                            </svg>
                            Add to Cart
                          </>
                        )}
                      </button>
                    )}
                  </div>
                )}

                {cartMessage && (
                  <p className={`text-sm text-center animate-fade-in ${
                    cartMessage === 'Added to cart!' ? 'text-emerald-400' : 'text-amber-400'
                  }`}>
                    {cartMessage}
                  </p>
                )}

                <div className="pt-3 border-t border-surface-700 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-surface-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Lifetime access
                  </div>
                  <div className="flex items-center gap-2 text-xs text-surface-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Certificate of completion
                  </div>
                  <div className="flex items-center gap-2 text-xs text-surface-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    AI-powered recommendations
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h2 className="text-xl font-bold text-surface-100 mb-6" id="reviews-heading">Reviews</h2>

        {/* Add review form — only if enrolled */}
        {isAuthenticated && enrolled && (
          <div className="card p-6 mb-8">
            <h3 className="text-base font-semibold text-surface-200 mb-4">Write a Review</h3>
            {reviewError && (
              <div className="mb-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                {reviewError}
              </div>
            )}
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-sm text-surface-400 mb-2">Your Rating</label>
                <StarRating rating={reviewRating} size="lg" interactive onChange={setReviewRating} />
              </div>
              <div>
                <label className="block text-sm text-surface-400 mb-2">Comment</label>
                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="input-field min-h-[100px] resize-none"
                  placeholder="Share your experience..."
                  id="review-comment"
                />
              </div>
              <button type="submit" disabled={reviewLoading} className="btn-primary" id="submit-review-btn">
                {reviewLoading ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        )}

        {/* Reviews list */}
        {reviews.length > 0 ? (
          <div className="space-y-4">
            {reviews.map((review) => (
              <ReviewCard key={review._id} review={review} />
            ))}
          </div>
        ) : (
          <p className="text-surface-500 text-sm">No reviews yet. Be the first!</p>
        )}
      </div>
    </div>
  );
}

export default CourseDetail;
