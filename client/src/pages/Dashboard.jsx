import { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import api from '../lib/api';
import useAuthStore from '../store/authStore';
import RecommendedRow from '../components/RecommendedRow';
import CourseCard from '../components/CourseCard';
import { DashboardSkeleton } from '../components/Skeleton';
import { getFallbackThumbnail } from '../lib/thumbnails';

// ─── Weekly activity chart (CSS-only) ───
function WeeklyActivityChart({ enrollments }) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  // Generate deterministic activity data from enrollments
  const today = new Date().getDay(); // 0=Sun..6=Sat
  const bars = days.map((_, i) => {
    const dayIndex = (i + 1) % 7; // Mon=1, Sun=0
    const base = enrollments.length * 0.3;
    const seed = (dayIndex + enrollments.length * 7 + 3) % 10;
    const hours = dayIndex <= today 
      ? Math.round((base + seed * 0.2) * 10) / 10
      : 0;
    return Math.min(hours, 5);
  });
  const maxBar = Math.max(...bars, 1);

  return (
    <div className="card p-5" id="weekly-activity-chart">
      <h3 className="text-sm font-bold text-surface-200 mb-4 flex items-center gap-2">
        <svg className="w-4 h-4 text-accent-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        Weekly Activity
      </h3>
      <div className="flex items-end justify-between gap-2 h-28">
        {days.map((day, i) => (
          <div key={day} className="flex-1 flex flex-col items-center gap-1.5">
            <div className="w-full relative" style={{ height: '80px' }}>
              <div
                className="absolute bottom-0 w-full rounded-t-md transition-all duration-700"
                style={{
                  height: `${(bars[i] / maxBar) * 100}%`,
                  background: bars[i] > 0 
                    ? `linear-gradient(to top, rgb(var(--brand-500)), rgb(var(--accent-500)))`
                    : 'rgb(var(--surface-700))',
                  minHeight: bars[i] > 0 ? '4px' : '2px',
                  opacity: bars[i] > 0 ? 1 : 0.3
                }}
              />
            </div>
            <span className="text-[10px] text-surface-500 font-medium">{day}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Weekly learning goal ring ───
function WeeklyGoalRing({ totalHours, goalHours = 5 }) {
  const percentage = Math.min(100, Math.round((totalHours / goalHours) * 100));
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="card p-5" id="weekly-goal-ring">
      <h3 className="text-sm font-bold text-surface-200 mb-4 flex items-center gap-2">
        <svg className="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        Weekly Goal
      </h3>
      <div className="flex items-center gap-5">
        <div className="relative w-24 h-24 flex-shrink-0">
          <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r={radius} fill="none" stroke="rgb(var(--surface-700))" strokeWidth="8" />
            <circle
              cx="50" cy="50" r={radius} fill="none"
              stroke="url(#goalGradient)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="transition-all duration-1000"
            />
            <defs>
              <linearGradient id="goalGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgb(var(--brand-400))" />
                <stop offset="100%" stopColor="rgb(var(--accent-400))" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-lg font-bold text-surface-100">{percentage}%</span>
          </div>
        </div>
        <div>
          <p className="text-2xl font-bold text-surface-100">{Math.round(totalHours * 10) / 10}h</p>
          <p className="text-xs text-surface-500">of {goalHours}h weekly goal</p>
          <p className="text-xs text-surface-400 mt-2">
            {percentage >= 100 ? '🎉 Goal reached!' : percentage >= 50 ? '💪 Over halfway!' : '🚀 Keep going!'}
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── AI Learning Insights ───
function AIInsightsCard({ enrollments }) {
  if (enrollments.length === 0) return null;

  // Derive top category from enrolled courses
  const categoryCounts = {};
  enrollments.forEach(e => {
    const cat = e.course?.category;
    if (cat) categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });
  const topCategory = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Technology';

  const insights = {
    'Web Development': { tip: 'Build a portfolio project to solidify your skills', next: 'Try adding backend APIs to your frontend projects' },
    'Data Science': { tip: 'Practice with real datasets from Kaggle', next: 'Explore machine learning after mastering data analysis' },
    'Cloud Computing': { tip: 'Get hands-on with free-tier cloud accounts', next: 'Try containerizing your applications with Docker' },
    'Business Finance': { tip: 'Apply concepts to your personal finances', next: 'Learn about financial modeling with spreadsheets' },
    'Graphic Design': { tip: 'Recreate designs you admire for practice', next: 'Build a design portfolio showcasing your best work' },
    'Musical Instruments': { tip: 'Practice for at least 15 minutes daily', next: 'Try learning music theory alongside your instrument' },
    'Marketing': { tip: 'Start a small project to apply marketing concepts', next: 'Learn analytics to measure your marketing impact' },
    'Personal Development': { tip: 'Apply one new concept each week', next: 'Combine productivity with communication skills' },
  };

  const insight = insights[topCategory] || insights['Web Development'];

  return (
    <div className="card p-5 bg-gradient-to-br from-brand-600/5 via-surface-800 to-accent-600/5 border-brand-500/10" id="ai-insights-card">
      <h3 className="text-sm font-bold text-surface-200 mb-3 flex items-center gap-2">
        <div className="w-5 h-5 rounded-full bg-gradient-to-br from-brand-400 to-accent-500 flex items-center justify-center">
          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        AI Learning Insights
      </h3>
      <div className="space-y-3">
        <div className="flex items-start gap-2">
          <span className="text-brand-400 flex-shrink-0 mt-0.5">💡</span>
          <p className="text-sm text-surface-300">
            <strong className="text-brand-300">Focus area:</strong> {topCategory} — {insight.tip}
          </p>
        </div>
        <div className="flex items-start gap-2">
          <span className="text-accent-400 flex-shrink-0 mt-0.5">🎯</span>
          <p className="text-sm text-surface-300">
            <strong className="text-accent-300">Next step:</strong> {insight.next}
          </p>
        </div>
        <div className="flex items-start gap-2">
          <span className="text-emerald-400 flex-shrink-0 mt-0.5">📊</span>
          <p className="text-sm text-surface-300">
            You've enrolled in <strong className="text-surface-100">{enrollments.length} courses</strong> across <strong className="text-surface-100">{Object.keys(categoryCounts).length} categories</strong>
          </p>
        </div>
      </div>
    </div>
  );
}

function Dashboard() {
  const user = useAuthStore((s) => s.user);
  const location = useLocation();
  const [recommendations, setRecommendations] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loadingRec, setLoadingRec] = useState(true);
  const [loadingEnrollments, setLoadingEnrollments] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [showSuccess, setShowSuccess] = useState(location.state?.paymentSuccess || false);

  useEffect(() => {
    const fetchRec = async () => {
      try {
        const res = await api.get('/api/recommendations');
        setRecommendations(res.data.recommendations);
      } catch (err) {
        try {
          const res = await api.get('/api/recommendations/trending?limit=10');
          setRecommendations(res.data.recommendations);
        } catch (e) {
          console.error('Fetch recommendations error:', e);
        }
      } finally {
        setLoadingRec(false);
      }
    };

    const fetchEnrollments = async () => {
      try {
        const res = await api.get('/api/enroll/my');
        setEnrollments(res.data.enrollments);
      } catch (err) {
        console.error('Fetch enrollments error:', err);
      } finally {
        setLoadingEnrollments(false);
      }
    };

    const fetchOrders = async () => {
      try {
        const res = await api.get('/api/orders/my');
        setOrders(res.data.orders);
      } catch (err) {
        console.error('Fetch orders error:', err);
      } finally {
        setLoadingOrders(false);
      }
    };

    fetchRec();
    fetchEnrollments();
    fetchOrders();
  }, []);

  // Auto-dismiss success toast
  useEffect(() => {
    if (showSuccess) {
      const timer = setTimeout(() => setShowSuccess(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [showSuccess]);

  // Compute stats
  const totalSpent = orders
    .filter(o => o.status === 'paid')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const inProgressEnrollments = enrollments.filter(e => e.progress > 0 && e.progress < 100);
  const completedCount = enrollments.filter(e => e.progress === 100).length;
  const avgProgress = enrollments.length > 0
    ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length)
    : 0;

  const totalHours = enrollments.reduce((sum, e) => {
    const dur = e.course?.duration || 0;
    return sum + (dur * e.progress / 100);
  }, 0);

  // Derive recommendation explanations from enrollments
  const getRecommendationReason = (recCourse) => {
    if (!recCourse || enrollments.length === 0) return null;
    const enrolledCats = enrollments.map(e => e.course?.category).filter(Boolean);
    if (enrolledCats.includes(recCourse.category)) {
      const matchedEnrollment = enrollments.find(e => e.course?.category === recCourse.category);
      return `Because you're learning "${matchedEnrollment?.course?.title?.slice(0, 40)}"`;
    }
    return 'Trending in your learning community';
  };

  const isLoading = loadingEnrollments && loadingOrders;

  if (isLoading) {
    return (
      <div className="pt-20 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <DashboardSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success Toast */}
        {showSuccess && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center gap-3 animate-slide-up">
            <svg className="w-6 h-6 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="font-semibold">Enrollment successful!</p>
              <p className="text-sm text-emerald-400/80">Your courses have been added to your library.</p>
            </div>
          </div>
        )}

        {/* Welcome */}
        <div className="mb-8 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-400 to-accent-500 flex items-center justify-center text-white text-xl font-bold ring-4 ring-surface-800">
            {user?.name?.charAt(0)?.toUpperCase() || '?'}
          </div>
          <div>
            <h1 className="text-3xl font-bold text-surface-100" id="dashboard-welcome">
              Welcome back, <span className="bg-gradient-to-r from-brand-300 to-accent-400 bg-clip-text text-transparent">{user?.name || 'Learner'}</span> 👋
            </h1>
            <p className="text-surface-400 mt-0.5">Continue your learning journey</p>
          </div>
        </div>

        {/* Last Accessed — Quick Resume */}
        {enrollments.length > 0 && enrollments[0].course && (
          <Link
            to={`/learn/${enrollments[0].course._id}`}
            className="mb-8 block card p-5 bg-gradient-to-r from-brand-600/10 via-surface-800 to-accent-600/10 border-brand-500/20 hover:border-brand-500/40 hover:-translate-y-0.5 transition-all group"
            id="last-accessed-card"
          >
            <div className="flex items-center gap-5">
              <img
                src={getFallbackThumbnail(enrollments[0].course)}
                alt={enrollments[0].course.title}
                className="w-28 h-[72px] object-cover rounded-lg flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-brand-400 uppercase tracking-wider mb-1">Continue where you left off</p>
                <h3 className="text-base font-semibold text-surface-100 truncate group-hover:text-brand-300 transition-colors">
                  {enrollments[0].course.title}
                </h3>
                <div className="flex items-center gap-3 mt-2">
                  <div className="flex-1 h-1.5 bg-surface-700 rounded-full overflow-hidden max-w-xs">
                    <div
                      className="h-full bg-gradient-to-r from-brand-400 to-accent-500 rounded-full transition-all duration-500"
                      style={{ width: `${enrollments[0].progress}%` }}
                    />
                  </div>
                  <span className="text-xs text-surface-400 flex-shrink-0">{enrollments[0].progress}% complete</span>
                </div>
              </div>
              <svg className="w-5 h-5 text-surface-500 group-hover:text-brand-400 group-hover:translate-x-1 transition-all flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </Link>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="card p-5 hover:border-brand-500/30 transition-colors" id="stat-enrolled">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-600/20 flex items-center justify-center">
                <svg className="w-5 h-5 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div>
                <p className="text-2xl font-bold text-surface-100">{enrollments.length}</p>
                <p className="text-xs text-surface-500">Enrolled</p>
              </div>
            </div>
          </div>

          <div className="card p-5 hover:border-accent-500/30 transition-colors" id="stat-progress">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent-600/20 flex items-center justify-center">
                <svg className="w-5 h-5 text-accent-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <p className="text-2xl font-bold text-surface-100">{avgProgress}%</p>
                <p className="text-xs text-surface-500">Avg Progress</p>
              </div>
            </div>
          </div>

          <div className="card p-5 hover:border-emerald-500/30 transition-colors" id="stat-completed">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600/20 flex items-center justify-center">
                <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
              <div>
                <p className="text-2xl font-bold text-surface-100">{completedCount}</p>
                <p className="text-xs text-surface-500">Completed</p>
              </div>
            </div>
          </div>

          <div className="card p-5 hover:border-amber-500/30 transition-colors" id="stat-hours">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-600/20 flex items-center justify-center">
                <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-2xl font-bold text-surface-100">{Math.round(totalHours)}h</p>
                <p className="text-xs text-surface-500">Hours Learned</p>
              </div>
            </div>
          </div>
        </div>

        {/* NEW: AI Insights + Weekly Goal + Activity Chart */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          <AIInsightsCard enrollments={enrollments} />
          <WeeklyGoalRing totalHours={totalHours} goalHours={5} />
          <WeeklyActivityChart enrollments={enrollments} />
        </div>

        {/* Continue Learning — in progress courses */}
        {inProgressEnrollments.length > 0 && (
          <section className="mb-10">
            <h2 className="text-xl font-bold text-surface-100 mb-5" id="continue-learning-heading">▶️ Continue Learning</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {inProgressEnrollments.slice(0, 3).map((enrollment) => (
                <Link
                  key={enrollment._id}
                  to={`/learn/${enrollment.course?._id}`}
                  className="card p-4 flex gap-4 hover:-translate-y-0.5 transition-all group"
                >
                  <img
                    src={getFallbackThumbnail(enrollment.course)}
                    alt={enrollment.course?.title}
                    className="w-24 h-16 object-cover rounded-lg flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-surface-200 line-clamp-1 group-hover:text-brand-400 transition-colors">
                      {enrollment.course?.title}
                    </h3>
                    <p className="text-xs text-surface-500 mt-0.5">{enrollment.course?.instructor}</p>
                    <div className="mt-2">
                      <div className="flex items-center justify-between text-xs text-surface-400 mb-1">
                        <span>{enrollment.progress}% complete</span>
                      </div>
                      <div className="w-full h-1.5 bg-surface-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-brand-400 to-accent-500 rounded-full transition-all duration-500"
                          style={{ width: `${enrollment.progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Recommended for You — with explanations */}
        <div className="mb-10">
          <h2 className="text-xl font-bold text-surface-100 mb-5" id="recommendations-heading">🎯 Recommended for You</h2>
          {loadingRec ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="skeleton rounded-xl overflow-hidden">
                  <div className="h-[153px] bg-surface-700/50" />
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-surface-700/50 rounded w-3/4 skeleton" />
                    <div className="h-3 bg-surface-700/50 rounded w-1/2 skeleton" />
                  </div>
                </div>
              ))}
            </div>
          ) : recommendations.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {recommendations.slice(0, 8).map((course) => (
                <div key={course._id}>
                  <CourseCard course={course} />
                  {enrollments.length > 0 && (
                    <p className="text-[11px] text-surface-500 mt-1.5 px-1 truncate italic">
                      {getRecommendationReason(course)}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-surface-500 text-sm">Enroll in courses to get personalized recommendations!</p>
          )}
        </div>

        {/* All Enrolled Courses */}
        <section className="mb-10">
          <h2 className="text-xl font-bold text-surface-100 mb-6" id="my-courses-heading">📚 My Courses</h2>
          {loadingEnrollments ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="skeleton rounded-xl overflow-hidden">
                  <div className="h-[153px] bg-surface-700/50" />
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-surface-700/50 rounded w-3/4 skeleton" />
                    <div className="h-3 bg-surface-700/50 rounded w-1/2 skeleton" />
                  </div>
                </div>
              ))}
            </div>
          ) : enrollments.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {enrollments.map((enrollment) => (
                <Link key={enrollment._id} to={`/learn/${enrollment.course?._id}`} className="relative group">
                  <CourseCard course={enrollment.course} />
                  {/* Progress overlay */}
                  <div className="absolute bottom-0 left-0 right-0 px-4 pb-3">
                    <div className="w-full h-1 bg-surface-900/80 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          enrollment.progress === 100
                            ? 'bg-emerald-400'
                            : 'bg-gradient-to-r from-brand-400 to-accent-500'
                        }`}
                        style={{ width: `${enrollment.progress}%` }}
                      />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="card p-8 text-center">
              <svg className="w-12 h-12 text-surface-600 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <h3 className="text-surface-300 font-semibold mb-1">No courses yet</h3>
              <p className="text-surface-500 text-sm mb-4">Start your learning journey by enrolling in a course</p>
              <Link to="/catalog" className="btn-gradient inline-block" id="explore-courses-cta">
                Explore Courses
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default Dashboard;
