const Interaction = require('../models/Interaction');
const Course = require('../models/Course');
const User = require('../models/User');

/**
 * Hybrid Recommendation Algorithm
 * Score = 0.5 × CF_score + 0.3 × CB_score + 0.2 × popularity_score
 */

// Jaccard similarity between two Sets
function jaccard(setA, setB) {
  const intersection = new Set([...setA].filter(x => setB.has(x)));
  const union = new Set([...setA, ...setB]);
  return union.size === 0 ? 0 : intersection.size / union.size;
}

// GET /api/recommendations
exports.getRecommendations = async (req, res, next) => {
  try {
    const userId = req.user._id.toString();
    const user = await User.findById(userId);

    // Courses to exclude (already purchased or in cart)
    const excludeIds = new Set([
      ...user.purchasedCourses.map(id => id.toString()),
      ...user.cart.map(id => id.toString())
    ]);

    // Get all courses
    const allCourses = await Course.find({});
    const candidateCourses = allCourses.filter(c => !excludeIds.has(c._id.toString()));

    if (candidateCourses.length === 0) {
      return res.json({ recommendations: [] });
    }

    // ============ POPULARITY SCORE ============
    const maxEnrollments = Math.max(...allCourses.map(c => c.enrollments), 1);

    const popularityScores = {};
    candidateCourses.forEach(course => {
      popularityScores[course._id.toString()] =
        0.6 * (course.enrollments / maxEnrollments) +
        0.4 * (course.rating / 5);
    });

    // Check if user has any interactions (cold start detection)
    const userInteractions = await Interaction.find({ userId });
    const userCourseIds = new Set(userInteractions.map(i => i.courseId.toString()));

    // Also add purchased courses and watch history (null-safe)
    user.purchasedCourses.filter(id => id).forEach(id => userCourseIds.add(id.toString()));
    (user.watchHistory || []).filter(w => w && w.courseId).forEach(w => userCourseIds.add(w.courseId.toString()));

    // COLD START: no interactions → pure popularity
    if (userCourseIds.size === 0) {
      const ranked = candidateCourses
        .map(c => ({ course: c, score: popularityScores[c._id.toString()] }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 10)
        .map(r => r.course);

      return res.json({ recommendations: ranked });
    }

    // ============ COLLABORATIVE FILTERING (CF) ============
    // Build user-course interaction map
    const allInteractions = await Interaction.find({});
    const userCourseMap = {};
    allInteractions.forEach(interaction => {
      const uid = interaction.userId.toString();
      if (!userCourseMap[uid]) userCourseMap[uid] = new Set();
      userCourseMap[uid].add(interaction.courseId.toString());
    });

    // Current user's set
    const currentUserSet = userCourseMap[userId] || userCourseIds;

    // Find K=10 most similar users
    const similarities = [];
    for (const [otherUserId, otherSet] of Object.entries(userCourseMap)) {
      if (otherUserId === userId) continue;
      const sim = jaccard(currentUserSet, otherSet);
      if (sim > 0) {
        similarities.push({ userId: otherUserId, similarity: sim, courses: otherSet });
      }
    }
    similarities.sort((a, b) => b.similarity - a.similarity);
    const topKUsers = similarities.slice(0, 10);

    // CF scores for candidate courses
    const cfScores = {};
    candidateCourses.forEach(course => {
      const cid = course._id.toString();
      const relevantUsers = topKUsers.filter(u => u.courses.has(cid));
      if (relevantUsers.length === 0) {
        cfScores[cid] = 0;
      } else {
        cfScores[cid] = relevantUsers.reduce((sum, u) => sum + u.similarity, 0) / relevantUsers.length;
      }
    });

    // ============ CONTENT-BASED (CB) ============
    // Build user interest vector from purchased courses + watch history (null-safe)
    const userCourseDocsIds = [
      ...user.purchasedCourses.filter(id => id).map(id => id.toString()),
      ...(user.watchHistory || []).filter(w => w && w.courseId).map(w => w.courseId.toString())
    ];
    const userCourseDocs = await Course.find({ _id: { $in: userCourseDocsIds } });

    const interestVector = new Set();
    userCourseDocs.forEach(course => {
      if (course.category) interestVector.add(course.category.toLowerCase());
      if (course.tags) {
        course.tags.forEach(tag => interestVector.add(tag.toLowerCase()));
      }
    });

    // CB scores
    const cbScores = {};
    let maxOverlap = 1;

    // First pass: calculate overlaps
    candidateCourses.forEach(course => {
      const courseTags = new Set();
      if (course.category) courseTags.add(course.category.toLowerCase());
      if (course.tags) {
        course.tags.forEach(tag => courseTags.add(tag.toLowerCase()));
      }
      const overlap = [...courseTags].filter(t => interestVector.has(t)).length;
      cbScores[course._id.toString()] = overlap;
      if (overlap > maxOverlap) maxOverlap = overlap;
    });

    // Normalize CB scores
    Object.keys(cbScores).forEach(cid => {
      cbScores[cid] = cbScores[cid] / maxOverlap;
    });

    // ============ HYBRID SCORE ============
    const scored = candidateCourses.map(course => {
      const cid = course._id.toString();
      const hybridScore =
        0.5 * (cfScores[cid] || 0) +
        0.3 * (cbScores[cid] || 0) +
        0.2 * (popularityScores[cid] || 0);

      return { course, score: hybridScore };
    });

    scored.sort((a, b) => b.score - a.score);
    const recommendations = scored.slice(0, 10).map(r => r.course);

    res.json({ recommendations });
  } catch (error) {
    next(error);
  }
};

// GET /api/recommendations/trending — public, no auth required
exports.getTrending = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    // Score by enrollments + rating
    const courses = await Course.find({})
      .sort({ enrollments: -1, rating: -1 })
      .limit(limit);

    res.json({ recommendations: courses });
  } catch (error) {
    next(error);
  }
};
