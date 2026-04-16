

const Course = require('../models/Course');

// In-memory context cache
let courseContextCache = null;
let cacheTimestamp = 0;
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

async function getCourseContext() {
  const now = Date.now();
  if (courseContextCache && (now - cacheTimestamp) < CACHE_TTL) {
    return courseContextCache;
  }

  const courses = await Course.find({})
    .select('title category rating enrollments price level')
    .sort({ enrollments: -1 })
    .limit(50);

  courseContextCache = courses.map(c =>
    `• ${c.title} (${c.category}, ${c.level}, ₹${c.price}, ${c.rating}★, ${c.enrollments} students)`
  ).join('\n');

  cacheTimestamp = now;
  return courseContextCache;
}

// ─── Gemini AI Integration (optional) ───
let geminiModel = null;
let geminiInitialized = false;

async function initGemini() {
  if (geminiInitialized) return !!geminiModel;
  geminiInitialized = true;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === '') {
    console.log('ℹ️  GEMINI_API_KEY not set — chatbot using smart fallback mode');
    return false;
  }

  try {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(apiKey);
    geminiModel = genAI.getGenerativeModel({ model: 'models/gemini-1.5-flash' });
    console.log('✅ Gemini AI initialized for chatbot');
    return true;
  } catch (err) {
    console.log('⚠️  Failed to initialize Gemini:', err.message, '— using fallback mode');
    return false;
  }
}

async function getGeminiResponse(message, courseContext) {
  if (!geminiModel) return null;

  try {
    const prompt = `You are the Edualze AI Course Assistant — a helpful, friendly learning advisor for an online education platform.

Your role:
- Recommend courses from the Edualze catalog below
- Help users find the right learning path
- Answer questions about courses, careers, and skills
- Be encouraging, concise, and use emojis sparingly

Available courses on Edualze:
${courseContext}

Rules:
- Only recommend courses that exist in the list above
- If asked about a topic not covered, say so politely and suggest the closest match
- Keep responses under 200 words
- Format course titles in bullet points when listing multiple
- Use markdown bold (**text**) for emphasis

User message: ${message}`;

    const result = await geminiModel.generateContent(prompt);
    const response = result.response;
    return response.text();
  } catch (err) {
    console.error('Gemini API error:', err.message);
    return null; // Fall back to keyword matching
  }
}

// Smart response generation (keyword-based fallback)
function generateSmartResponse(message, courseContext) {
  const msg = message.toLowerCase();

  // Category-based recommendations
  const categoryKeywords = {
    'Web Development': ['web', 'javascript', 'react', 'node', 'html', 'css', 'frontend', 'backend', 'fullstack', 'full stack', 'angular', 'vue', 'python web', 'django', 'flask', 'programming', 'coding', 'developer'],
    'Data Science': ['data', 'machine learning', 'ai', 'artificial intelligence', 'python', 'ml', 'deep learning', 'statistics', 'analytics', 'tensorflow', 'pandas', 'numpy', 'nlp', 'chatgpt', 'generative'],
    'Cloud Computing': ['cloud', 'aws', 'azure', 'gcp', 'devops', 'docker', 'kubernetes', 'linux', 'cybersecurity', 'security', 'networking', 'terraform', 'ansible'],
    'Business Finance': ['business', 'finance', 'accounting', 'investing', 'stock', 'trading', 'cryptocurrency', 'blockchain', 'management', 'excel', 'pmp', 'project management'],
    'Graphic Design': ['design', 'photoshop', 'illustrator', 'figma', 'ux', 'ui', 'graphic', 'blender', '3d', 'animation', 'video', 'premiere', 'photography', 'art'],
    'Musical Instruments': ['music', 'guitar', 'piano', 'drums', 'singing', 'ukulele', 'violin', 'production', 'ableton', 'theory'],
    'Marketing': ['marketing', 'seo', 'social media', 'ads', 'email', 'content', 'copywriting', 'youtube', 'tiktok', 'affiliate'],
    'Personal Development': ['productivity', 'leadership', 'speaking', 'confidence', 'mindfulness', 'meditation', 'memory', 'negotiation', 'emotional intelligence', 'time management'],
  };

  // Detect which category the user is asking about
  let matchedCategory = null;
  let maxMatches = 0;
  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    const matches = keywords.filter(kw => msg.includes(kw)).length;
    if (matches > maxMatches) {
      maxMatches = matches;
      matchedCategory = category;
    }
  }

  // Parse course context to find relevant courses
  const lines = courseContext.split('\n');

  if (matchedCategory) {
    const relevantCourses = lines
      .filter(line => line.includes(matchedCategory))
      .slice(0, 5);

    if (relevantCourses.length > 0) {
      return `Great question! Based on your interest in **${matchedCategory}**, here are some top courses I'd recommend:\n\n${relevantCourses.join('\n')}\n\n💡 You can explore more in our **Course Catalog** — use the category filters to narrow down your choices!`;
    }
  }

  // Greeting detection
  if (msg.match(/^(hi|hello|hey|howdy|greetings)/)) {
    return `Hey there! 👋 I'm the **Edualze AI Assistant**. I can help you:\n\n🎯 **Find the perfect course** for your goals\n📊 **Compare courses** across different topics\n🗺️ **Create a learning path** for your career\n\nWhat would you like to learn? Just tell me your interests!`;
  }

  // Help with choosing
  if (msg.includes('recommend') || msg.includes('suggest') || msg.includes('which course') || msg.includes('what should')) {
    return `I'd love to help you find the perfect course! To give you the best recommendation, tell me:\n\n1️⃣ **What topic** are you interested in? (e.g., web development, data science, design)\n2️⃣ **Your skill level** — beginner, intermediate, or advanced?\n3️⃣ **Your goal** — career switch, skill upgrade, or hobby?\n\nJust type your answer and I'll find the best matches! 🎯`;
  }

  // Beginner path
  if (msg.includes('beginner') || msg.includes('start') || msg.includes('new to') || msg.includes('learn')) {
    const beginnerCourses = lines
      .filter(line => line.includes('Beginner'))
      .slice(0, 4);

    if (beginnerCourses.length > 0) {
      return `Welcome to your learning journey! 🚀 Here are some great beginner-friendly courses:\n\n${beginnerCourses.join('\n')}\n\n🌟 **Pro tip:** Start with one course, complete it fully, then move to the next. Consistency beats intensity!`;
    }
  }

  // Price related
  if (msg.includes('free') || msg.includes('cheap') || msg.includes('affordable') || msg.includes('price')) {
    return `💰 Great news! On Edualze, you can **enroll for free** in any course to start learning immediately.\n\nAll our courses are priced competitively, and we frequently run promotions. Here's what I'd suggest:\n\n1. Browse our **Course Catalog** to find topics you love\n2. Click **"Enroll Now"** on any course to start instantly\n3. Track your progress on your **Dashboard**\n\nWhat topic interests you? I can point you to the best courses! 🎯`;
  }

  // Career related
  if (msg.includes('career') || msg.includes('job') || msg.includes('interview') || msg.includes('hire') || msg.includes('salary')) {
    return `🎯 For **career advancement**, here's a strategic learning path:\n\n**Tech careers:** Start with Web Development or Data Science — these have the highest demand.\n\n**Non-tech careers:** Marketing and Business Finance courses can boost your profile significantly.\n\n**For interviews:** Focus on Data Structures & Algorithms, and System Design courses.\n\nWant me to suggest specific courses for your career goal? Tell me what role you're targeting! 💼`;
  }

  // Fallback
  return `That's an interesting question! 🤔\n\nHere are some popular courses our students love:\n\n${lines.slice(0, 4).join('\n')}\n\nI can help you find courses on any topic — just mention what you'd like to learn, and I'll give you personalized recommendations! 🎯\n\nYou can also explore our full **Course Catalog** for more options.`;
}

// POST /api/chat
exports.sendMessage = async (req, res, next) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ message: 'Message is required.' });
    }

    if (message.length > 500) {
      return res.status(400).json({ message: 'Message too long. Keep it under 500 characters.' });
    }

    const courseContext = await getCourseContext();
    const msg = message.trim().toLowerCase();

    // Build personalized context from user's enrolled courses
    let personalContext = '';
    if (req.user && req.user.enrolledCourses) {
      const enrolledNames = req.user.enrolledCourses
        .filter(ec => ec.courseId)
        .map(ec => `${ec.courseId.title} (${ec.courseId.category})`)
        .slice(0, 10);
      if (enrolledNames.length > 0) {
        personalContext = `\nUser "${req.user.name}" is currently enrolled in:\n${enrolledNames.map(n => `- ${n}`).join('\n')}`;
      }
    }

    // Handle quick-action keywords with personalization
    if (req.user && (msg === 'my progress' || msg.includes('my progress'))) {
      const enrolledCount = req.user.enrolledCourses?.filter(ec => ec.courseId).length || 0;
      const reply = enrolledCount > 0
        ? `📊 **Your Learning Summary**\n\nYou're enrolled in **${enrolledCount} courses**! Here's what you're learning:\n\n${req.user.enrolledCourses.filter(ec => ec.courseId).map(ec => `• ${ec.courseId.title}`).join('\n')}\n\n💪 Keep up the great work! Head to your **Dashboard** for detailed progress tracking.`
        : `📊 You haven't enrolled in any courses yet. Browse the **Course Catalog** to find your first course!`;
      return res.json({ reply, timestamp: new Date().toISOString() });
    }

    if (msg === 'study tips' || msg.includes('study tip')) {
      const tips = [
        `📚 **Study Tips for Effective Learning:**\n\n1. **Pomodoro Technique** — Study for 25 min, break for 5 min\n2. **Active Recall** — Test yourself instead of re-reading\n3. **Spaced Repetition** — Review material at increasing intervals\n4. **Teach Others** — Explaining concepts solidifies understanding\n5. **Build Projects** — Apply theory to real-world problems\n\n🎯 Consistency beats intensity. Even 30 min/day adds up!`,
        `🧠 **Top Learning Strategies:**\n\n1. **Take Notes by Hand** — Writing boosts retention by 25%\n2. **Code Along** — Don't just watch, type every line yourself\n3. **Join Communities** — Discuss & collaborate with peers\n4. **Set Weekly Goals** — Track your progress on the Dashboard\n5. **Review Before Sleep** — Memory consolidation happens overnight\n\n💡 Focus on understanding, not just completion!`
      ];
      const reply = tips[Math.floor(Math.random() * tips.length)];
      return res.json({ reply, timestamp: new Date().toISOString() });
    }

    if (req.user && (msg === 'suggest courses' || msg === 'suggest' || msg.includes('suggest courses'))) {
      const enrolledCategories = req.user.enrolledCourses
        ?.filter(ec => ec.courseId)
        .map(ec => ec.courseId.category) || [];
      const uniqueCats = [...new Set(enrolledCategories)];
      
      if (uniqueCats.length > 0) {
        const lines = courseContext.split('\n');
        const suggestions = lines
          .filter(line => uniqueCats.some(cat => line.includes(cat)))
          .slice(0, 4);
        const reply = `🎯 Based on your interest in **${uniqueCats.join(', ')}**, here are my top picks:\n\n${suggestions.join('\n')}\n\n💡 These complement what you're already learning! Check the **Catalog** for more.`;
        return res.json({ reply, timestamp: new Date().toISOString() });
      }
    }

    // Try Gemini first with personalized context
    let reply = null;
    const geminiAvailable = await initGemini();
    if (geminiAvailable) {
      reply = await getGeminiResponse(message.trim(), courseContext + personalContext);
    }
    if (!reply) {
      reply = generateSmartResponse(message.trim(), courseContext);
      // Add personal touch for logged-in users
      if (personalContext && !reply.includes('enrolled')) {
        reply += `\n\n✨ _I can see you're already learning — type **"suggest courses"** for personalized picks!_`;
      }
    }

    res.json({
      reply,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
};
