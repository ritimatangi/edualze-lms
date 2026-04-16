import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import RecommendedRow from '../components/RecommendedRow';

const CATEGORIES = [
  { name: 'Web Development', icon: '💻', color: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30' },
  { name: 'Data Science', icon: '📊', color: 'from-purple-500/20 to-pink-500/20 border-purple-500/30' },
  { name: 'Cloud Computing', icon: '☁️', color: 'from-sky-500/20 to-indigo-500/20 border-sky-500/30' },
  { name: 'Business Finance', icon: '💹', color: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/30' },
  { name: 'Graphic Design', icon: '🎨', color: 'from-orange-500/20 to-rose-500/20 border-orange-500/30' },
  { name: 'Marketing', icon: '📈', color: 'from-pink-500/20 to-violet-500/20 border-pink-500/30' },
  { name: 'Musical Instruments', icon: '🎵', color: 'from-amber-500/20 to-yellow-500/20 border-amber-500/30' },
  { name: 'Personal Development', icon: '🧠', color: 'from-lime-500/20 to-green-500/20 border-lime-500/30' },
];

const FEATURES = [
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    title: 'AI-Powered Learning',
    description: 'Smart recommendations that adapt to your interests, pace, and career goals.'
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    title: 'Progress Tracking',
    description: 'Track your learning journey with detailed dashboards and progress analytics.'
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
    title: '120+ Expert Courses',
    description: 'Curated courses from industry experts across 8 categories and all skill levels.'
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    ),
    title: 'AI Course Assistant',
    description: 'Ask our AI chatbot for personalized course recommendations and learning advice.'
  },
];

function Home() {
  const [trending, setTrending] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loadingTrending, setLoadingTrending] = useState(true);
  const [loadingTopRated, setLoadingTopRated] = useState(true);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const res = await api.get('/api/courses?limit=10&sort=enrollments&order=desc');
        setTrending(res.data.courses);
      } catch (err) {
        console.error('Fetch trending error:', err);
      } finally {
        setLoadingTrending(false);
      }
    };

    const fetchTopRated = async () => {
      try {
        const res = await api.get('/api/courses?limit=10&sort=rating&order=desc');
        setTopRated(res.data.courses);
      } catch (err) {
        console.error('Fetch top rated error:', err);
      } finally {
        setLoadingTopRated(false);
      }
    };

    const fetchFeatured = async () => {
      try {
        const res = await api.get('/api/courses?limit=10&sort=rating&order=desc&level=Beginner');
        setFeatured(res.data.courses);
      } catch (err) {
        console.error('Fetch featured error:', err);
      } finally {
        setLoadingFeatured(false);
      }
    };

    fetchTrending();
    fetchTopRated();
    fetchFeatured();
  }, []);

  return (
    <div className="pt-16">
      {/* ─── Hero Section ─── */}
      <section className="relative overflow-hidden min-h-[600px] flex items-center">
        {/* Animated background */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-900/40 via-surface-900 to-accent-900/20" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[700px] bg-brand-500/8 rounded-full blur-3xl -translate-y-1/3 animate-float" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-accent-600/8 rounded-full blur-3xl translate-y-1/3 animate-float" style={{ animationDelay: '3s' }} />
        <div className="absolute top-1/2 left-1/4 w-2 h-2 bg-brand-400 rounded-full animate-pulse" />
        <div className="absolute top-1/3 right-1/3 w-1.5 h-1.5 bg-accent-400 rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute bottom-1/3 left-1/3 w-1 h-1 bg-brand-300 rounded-full animate-pulse" style={{ animationDelay: '2s' }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 w-full">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-brand-500/10 to-accent-500/10 border border-brand-500/20 text-brand-400 text-sm font-medium mb-6 animate-fade-in">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              AI-Powered Learning Platform
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-surface-100 leading-[1.1] animate-slide-up" id="hero-heading">
              Learn Smarter{' '}
              <span className="bg-gradient-to-r from-brand-300 via-brand-400 to-accent-400 bg-clip-text text-transparent">
                with AI
              </span>
            </h1>

            <p className="mt-6 text-lg text-surface-400 max-w-2xl mx-auto leading-relaxed animate-slide-up" style={{ animationDelay: '100ms' }}>
              Edualze uses intelligent recommendations to match you with the perfect courses.
              Master new skills faster with personalized learning paths and AI guidance.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '200ms' }}>
              <Link to="/catalog" className="btn-gradient text-base !py-3.5 !px-8 flex items-center gap-2" id="hero-browse">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Explore Courses
              </Link>
              <Link to="/register" className="btn-secondary text-base !py-3.5 !px-8 flex items-center gap-2" id="hero-signup">
                Start Learning Free
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>

            {/* Stats */}
            <div className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto animate-fade-in" style={{ animationDelay: '400ms' }}>
              {[
                { value: '120+', label: 'Courses' },
                { value: '10M+', label: 'Students' },
                { value: '4.7★', label: 'Avg Rating' }
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-brand-300 to-accent-400 bg-clip-text text-transparent">
                    {stat.value}
                  </p>
                  <p className="text-xs text-surface-500 mt-1 font-medium">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Category Cards ─── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl font-bold text-surface-100 mb-6 text-center" id="categories-heading">
          Explore by Category
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              onClick={() => navigate(`/catalog?category=${encodeURIComponent(cat.name)}`)}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-xl bg-gradient-to-br ${cat.color} border
                hover:scale-[1.03] hover:shadow-lg
                transition-all duration-200 group`}
              id={`category-${cat.name.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <span className="text-2xl">{cat.icon}</span>
              <span className="text-sm font-medium text-surface-200 group-hover:text-surface-100 text-left leading-tight">
                {cat.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* ─── Featured Courses ─── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <RecommendedRow title="✨ Featured for Beginners" courses={featured} loading={loadingFeatured} />
      </section>

      {/* ─── Trending Courses ─── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <RecommendedRow title="🔥 Trending Courses" courses={trending} loading={loadingTrending} />
      </section>

      {/* ─── Top Rated ─── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <RecommendedRow title="⭐ Top Rated" courses={topRated} loading={loadingTopRated} />
      </section>

      {/* ─── Why Edualze ─── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-surface-100 mb-3" id="features-heading">
            Why Choose{' '}
            <span className="bg-gradient-to-r from-brand-400 to-accent-400 bg-clip-text text-transparent">Edualze</span>?
          </h2>
          <p className="text-surface-400 max-w-lg mx-auto">
            Experience the future of online learning with AI-driven personalization
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((feature) => (
            <div key={feature.title} className="card p-6 text-center hover:-translate-y-1 transition-all duration-300 group">
              <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-gradient-to-br from-brand-500/20 to-accent-500/20 border border-brand-500/20 flex items-center justify-center text-brand-400 group-hover:shadow-glow transition-shadow duration-300">
                {feature.icon}
              </div>
              <h3 className="text-base font-semibold text-surface-100 mb-2">{feature.title}</h3>
              <p className="text-sm text-surface-400 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Footer CTA ─── */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-brand-900/30 via-accent-900/20 to-brand-900/30" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-brand-500/10 rounded-full blur-3xl" />
        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-surface-100 mb-4">
            Ready to start your journey?
          </h2>
          <p className="text-surface-400 mb-8 max-w-lg mx-auto">
            Join millions of learners and unlock your potential with AI-curated courses from industry experts.
          </p>
          <Link to="/register" className="btn-gradient text-lg !py-3.5 !px-10" id="footer-cta">
            Get Started for Free
          </Link>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="border-t border-surface-800 py-8">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gradient-to-br from-brand-400 to-accent-600 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="text-sm font-bold bg-gradient-to-r from-brand-400 to-accent-400 bg-clip-text text-transparent">Edualze</span>
          </div>
          <p className="text-sm text-surface-500">
            © 2026 Edualze. Learn Smarter with AI. Built with ❤️ for learners worldwide.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Home;
