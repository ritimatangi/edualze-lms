import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../lib/api';
import useAuthStore from '../store/authStore';
import { getFallbackThumbnail } from '../lib/thumbnails';

// localStorage helper for lesson completion
function getCompletedLessons(userId, courseId) {
  try {
    const key = `edualze_lessons_${userId}_${courseId}`;
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch { return []; }
}
function setCompletedLessons(userId, courseId, lessons) {
  const key = `edualze_lessons_${userId}_${courseId}`;
  localStorage.setItem(key, JSON.stringify(lessons));
}

function CourseLearning() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolled, setEnrolled] = useState(false);
  const [activeLesson, setActiveLesson] = useState(0);
  const [completedIds, setCompletedIds] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        // Fetch course data
        const courseRes = await api.get(`/api/courses/${id}`);
        setCourse(courseRes.data.course);

        // Check enrollment
        if (isAuthenticated) {
          const enrollRes = await api.get('/api/enroll/my');
          const isEnrolled = enrollRes.data.enrollments.some(e => e.course?._id === id);
          setEnrolled(isEnrolled);

          if (!isEnrolled) {
            navigate(`/course/${id}`);
            return;
          }

          // Load completed lessons from localStorage
          setCompletedIds(getCompletedLessons(user._id, id));
        } else {
          navigate('/login');
          return;
        }
      } catch (err) {
        console.error('Error loading course:', err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [id, isAuthenticated, user, navigate]);

  const totalLessons = course?.lessons?.length || 0;
  const progress = totalLessons > 0 ? Math.round((completedIds.length / totalLessons) * 100) : 0;

  const syncProgress = useCallback(async (newProgress) => {
    setSaving(true);
    try {
      await api.put(`/api/enroll/${id}/progress`, { progress: newProgress });
    } catch (err) {
      console.error('Progress sync error:', err);
    } finally {
      setSaving(false);
    }
  }, [id]);

  const toggleLessonComplete = useCallback((lessonIndex) => {
    if (!user) return;
    const exists = completedIds.includes(lessonIndex);
    let updated;
    if (exists) {
      updated = completedIds.filter(i => i !== lessonIndex);
    } else {
      updated = [...completedIds, lessonIndex];
    }
    setCompletedIds(updated);
    setCompletedLessons(user._id, id, updated);

    // Calculate and sync progress
    const newProgress = totalLessons > 0 ? Math.round((updated.length / totalLessons) * 100) : 0;
    syncProgress(newProgress);
  }, [completedIds, user, id, totalLessons, syncProgress]);

  if (loading) {
    return (
      <div className="pt-16 min-h-screen">
        <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-surface-400 text-sm">Loading course...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!course || !enrolled) return null;

  const lessons = course.lessons || [];
  const currentLesson = lessons[activeLesson];
  const currentVideoUrl = currentLesson?.videoUrl || course.videoUrl || '';

  return (
    <div className="pt-16 min-h-screen bg-surface-950">
      {/* Top Bar */}
      <div className="bg-surface-900 border-b border-surface-700/50 px-4 py-2.5 flex items-center gap-4">
        <Link to={`/course/${id}`} className="text-surface-400 hover:text-surface-200 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </Link>
        <h1 className="text-sm font-semibold text-surface-200 truncate flex-1">{course.title}</h1>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2">
            <div className="w-32 h-1.5 bg-surface-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-brand-400 to-accent-500 rounded-full transition-all duration-700"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-xs text-surface-400 font-medium">{progress}%</span>
          </div>
          {saving && (
            <div className="w-4 h-4 border-2 border-brand-400/30 border-t-brand-400 rounded-full animate-spin" />
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg hover:bg-surface-700 text-surface-400 hover:text-surface-200 transition-colors"
            title="Toggle lesson list"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex h-[calc(100vh-7.5rem)]">
        {/* Video Player Area */}
        <div className={`flex-1 flex flex-col transition-all duration-300 ${sidebarOpen ? '' : 'w-full'}`}>
          {/* Video */}
          <div className="bg-black flex items-center justify-center aspect-video max-h-[65vh] w-full">
            {currentVideoUrl ? (
              <iframe
                src={currentVideoUrl}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title={currentLesson?.title || 'Course Video'}
              />
            ) : (
              <div className="flex flex-col items-center gap-3 text-surface-500">
                <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm">No video available for this lesson</p>
              </div>
            )}
          </div>

          {/* Lesson Info + Actions */}
          <div className="p-6 overflow-y-auto flex-1">
            <div className="max-w-3xl">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="text-xs text-brand-400 font-semibold uppercase tracking-wider mb-1">
                    Lesson {activeLesson + 1} of {totalLessons}
                  </p>
                  <h2 className="text-xl font-bold text-surface-100">
                    {currentLesson?.title || 'Introduction'}
                  </h2>
                </div>
                <button
                  onClick={() => toggleLessonComplete(activeLesson)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                    completedIds.includes(activeLesson)
                      ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-600/30'
                      : 'bg-brand-600 text-white hover:bg-brand-700'
                  }`}
                  id="mark-complete-btn"
                >
                  {completedIds.includes(activeLesson) ? (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Completed
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Mark as Complete
                    </>
                  )}
                </button>
              </div>

              {/* Nav buttons */}
              <div className="flex items-center gap-3 mt-6">
                <button
                  onClick={() => setActiveLesson(Math.max(0, activeLesson - 1))}
                  disabled={activeLesson === 0}
                  className="btn-secondary !py-2 !px-4 text-sm disabled:opacity-30"
                >
                  ← Previous
                </button>
                <button
                  onClick={() => setActiveLesson(Math.min(totalLessons - 1, activeLesson + 1))}
                  disabled={activeLesson >= totalLessons - 1}
                  className="btn-primary !py-2 !px-4 text-sm disabled:opacity-30"
                >
                  Next Lesson →
                </button>
              </div>

              {/* Course Overview */}
              <div className="mt-8 pt-6 border-t border-surface-700/50">
                <h3 className="text-base font-semibold text-surface-200 mb-2">About this course</h3>
                <p className="text-sm text-surface-400 leading-relaxed">{course.description}</p>

                <div className="flex flex-wrap gap-4 mt-4 text-xs text-surface-500">
                  <span className="flex items-center gap-1.5">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {course.duration}h total
                  </span>
                  <span className="flex items-center gap-1.5">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                    {totalLessons} lessons
                  </span>
                  <span className="flex items-center gap-1.5">
                    👤 {course.instructor}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lesson Sidebar */}
        {sidebarOpen && (
          <div className="w-80 flex-shrink-0 bg-surface-900 border-l border-surface-700/50 flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-surface-700/50">
              <h3 className="text-sm font-bold text-surface-200">Course Content</h3>
              <p className="text-xs text-surface-500 mt-0.5">
                {completedIds.length}/{totalLessons} lessons completed
              </p>
            </div>
            <div className="flex-1 overflow-y-auto">
              {lessons.map((lesson, i) => {
                const isCompleted = completedIds.includes(i);
                const isActive = activeLesson === i;
                return (
                  <button
                    key={i}
                    onClick={() => setActiveLesson(i)}
                    className={`w-full text-left px-4 py-3 flex items-start gap-3 border-b border-surface-800 transition-colors ${
                      isActive
                        ? 'bg-brand-600/10 border-l-2 border-l-brand-500'
                        : 'hover:bg-surface-800/50 border-l-2 border-l-transparent'
                    }`}
                  >
                    {/* Status indicator */}
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                      isCompleted
                        ? 'bg-emerald-600/20 text-emerald-400'
                        : isActive
                          ? 'bg-brand-600/20 text-brand-400'
                          : 'bg-surface-700/50 text-surface-500'
                    }`}>
                      {isCompleted ? (
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        <span className="text-xs font-medium">{i + 1}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm truncate ${
                        isActive ? 'text-brand-300 font-semibold' : isCompleted ? 'text-surface-400' : 'text-surface-300'
                      }`}>
                        {lesson.title}
                      </p>
                      <p className="text-xs text-surface-600 mt-0.5">
                        {lesson.duration > 0 ? `${lesson.duration}h` : '—'}
                      </p>
                    </div>
                    {isActive && (
                      <div className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse flex-shrink-0 mt-2" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Completion banner */}
            {progress === 100 && (
              <div className="px-4 py-3 bg-emerald-600/10 border-t border-emerald-500/20 text-center">
                <p className="text-sm font-semibold text-emerald-400">🎉 Course Complete!</p>
                <p className="text-xs text-emerald-400/70 mt-0.5">Congratulations on finishing!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default CourseLearning;
