require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const Course = require('../models/Course');

const CSV_PATH = path.join(__dirname, 'udemy_courses.csv');

// Curated, stable Unsplash image pools per category (640x360 direct links)
const CATEGORY_IMAGES = {
  'Web Development': [
    'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1537432376149-e89aded784a3?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=640&h=360&fit=crop',
  ],
  'Data Science': [
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1518186233392-c232efbf2373?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=640&h=360&fit=crop',
  ],
  'Cloud Computing': [
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1510511459019-5dda7724fd87?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1563986768609-322da13575f2?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1484417894907-623942c8ee29?w=640&h=360&fit=crop',
  ],
  'Business Finance': [
    'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1553729459-uj490d80e1a3?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1591696205602-2f950c417cb9?w=640&h=360&fit=crop',
  ],
  'Graphic Design': [
    'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1609921212029-bb5a28e60960?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1572044162444-ad60f128bdea?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=640&h=360&fit=crop',
  ],
  'Musical Instruments': [
    'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1525201548942-d8732f6617a0?w=640&h=360&fit=crop',
  ],
  'Marketing': [
    'https://images.unsplash.com/photo-1533750349088-cd871a92f312?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1432888622747-4eb9a8efeb07?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1552664730-d307ca884978?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1557838923-2985c318be48?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=640&h=360&fit=crop',
  ],
  'Personal Development': [
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1471107340929-a87cd0f5b5f3?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1507209696998-3c532be9b2b5?w=640&h=360&fit=crop',
  ],
};

// Simple deterministic hash from title string → index into image pool
function hashTitle(title) {
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = ((hash << 5) - hash) + title.charCodeAt(i);
    hash |= 0; // Convert to 32-bit int
  }
  return Math.abs(hash);
}

function getCategoryImage(title, category) {
  const pool = CATEGORY_IMAGES[category] || CATEGORY_IMAGES['Web Development'];
  return pool[hashTitle(title) % pool.length];
}

// ─── YouTube embed pools per category (free, embeddable tutorials) ───
const CATEGORY_VIDEOS = {
  'Web Development': [
    'https://www.youtube.com/embed/PkZNo7MFNFg', // JS tutorial
    'https://www.youtube.com/embed/w7ejDZ8SWv8', // React
    'https://www.youtube.com/embed/Oe421EPjeBE', // Node.js
    'https://www.youtube.com/embed/UB1O30fR-EE', // HTML/CSS
    'https://www.youtube.com/embed/f2EqECiTBL8', // Full Stack
  ],
  'Data Science': [
    'https://www.youtube.com/embed/r-uOLxNrNk8', // DS intro
    'https://www.youtube.com/embed/ua-CiDNNj30', // Python
    'https://www.youtube.com/embed/7eh4d6sabA0', // Pandas
    'https://www.youtube.com/embed/GwIo3gDZCVQ', // ML basics
    'https://www.youtube.com/embed/aircAruvnKk', // Neural networks
  ],
  'Cloud Computing': [
    'https://www.youtube.com/embed/3hLmDS179YE', // AWS
    'https://www.youtube.com/embed/NKEFWyqJ5XA', // Cloud intro
    'https://www.youtube.com/embed/fqMOX6JJhGo', // Docker
    'https://www.youtube.com/embed/X48VuDVv0do', // Kubernetes
  ],
  'Business Finance': [
    'https://www.youtube.com/embed/WEDIj9JBTC8', // Finance basics
    'https://www.youtube.com/embed/PHe0bXAIuk0', // Excel
    'https://www.youtube.com/embed/p7HKvqRI_Bo', // Stock market
  ],
  'Graphic Design': [
    'https://www.youtube.com/embed/YqQx75OPRa0', // Photoshop
    'https://www.youtube.com/embed/FK4YusHIIl0', // Figma
    'https://www.youtube.com/embed/kbKtFN71Lfs', // Blender
  ],
  'Musical Instruments': [
    'https://www.youtube.com/embed/BBz-Jyr23M4', // Guitar
    'https://www.youtube.com/embed/827jmswqnEA', // Piano
    'https://www.youtube.com/embed/WGEhYMrVjQE', // Music theory
  ],
  'Marketing': [
    'https://www.youtube.com/embed/nU-IIXBWlS4', // Digital marketing
    'https://www.youtube.com/embed/Y2OQCA7QVaw', // SEO
    'https://www.youtube.com/embed/I2pwcAVonKI', // Social media
  ],
  'Personal Development': [
    'https://www.youtube.com/embed/ZXsQAXx_ao0', // Productivity
    'https://www.youtube.com/embed/2X4qySqsYP8', // Public speaking
    'https://www.youtube.com/embed/iONDebHX9qk', // Time management
  ],
};

// ─── Lesson title templates per category ───
const LESSON_TEMPLATES = {
  'Web Development': ['Introduction & Setup', 'HTML Fundamentals', 'CSS Styling Deep Dive', 'JavaScript Essentials', 'DOM Manipulation', 'Working with APIs', 'State Management', 'Authentication & Security', 'Deployment & CI/CD', 'Building a Real Project', 'Performance Optimization', 'Testing Strategies'],
  'Data Science': ['Getting Started with Python', 'NumPy & Arrays', 'Pandas DataFrames', 'Data Visualization', 'Statistical Analysis', 'Machine Learning Basics', 'Supervised Learning', 'Unsupervised Learning', 'Model Evaluation', 'Deep Learning Intro', 'Real-World Projects'],
  'Cloud Computing': ['Cloud Computing Overview', 'Virtualization Concepts', 'Setting Up Your Environment', 'Core Services Walk-through', 'Networking & Security', 'Storage Solutions', 'Serverless Architecture', 'Containers & Docker', 'Kubernetes Orchestration', 'Monitoring & Logging', 'Cost Optimization'],
  'Business Finance': ['Finance Fundamentals', 'Reading Financial Statements', 'Budgeting & Forecasting', 'Investment Strategies', 'Risk Management', 'Excel for Finance', 'Valuation Methods', 'Portfolio Management', 'Tax Planning', 'Case Studies'],
  'Graphic Design': ['Design Principles', 'Color Theory', 'Typography Essentials', 'Layout & Composition', 'Working with Tools', 'Logo Design', 'Brand Identity', 'UI/UX Fundamentals', 'Photo Editing', 'Portfolio Building'],
  'Musical Instruments': ['Getting Started', 'Basic Techniques', 'Reading Sheet Music', 'Chords & Scales', 'Rhythm & Timing', 'Playing Simple Songs', 'Intermediate Techniques', 'Music Theory Applied', 'Advanced Patterns', 'Performance Practice'],
  'Marketing': ['Marketing Fundamentals', 'Digital Marketing Overview', 'Content Strategy', 'Social Media Marketing', 'Email Marketing', 'SEO Basics', 'Google Analytics', 'Paid Advertising', 'Conversion Optimization', 'Campaign Management'],
  'Personal Development': ['Setting Goals', 'Time Management', 'Building Habits', 'Communication Skills', 'Emotional Intelligence', 'Productivity Systems', 'Leadership Basics', 'Mindfulness & Focus', 'Career Planning', 'Taking Action'],
};

function generateLessons(title, category, totalDuration) {
  const templates = LESSON_TEMPLATES[category] || LESSON_TEMPLATES['Web Development'];
  const videos = CATEGORY_VIDEOS[category] || CATEGORY_VIDEOS['Web Development'];
  const numLessons = 5 + (hashTitle(title) % 6); // 5 to 10 lessons
  const lessonCount = Math.min(numLessons, templates.length);
  const perLessonDuration = totalDuration > 0 ? Math.round((totalDuration / lessonCount) * 10) / 10 : 0.5;

  const lessons = [];
  for (let i = 0; i < lessonCount; i++) {
    lessons.push({
      title: templates[i],
      duration: perLessonDuration,
      videoUrl: videos[i % videos.length],
      order: i + 1,
    });
  }
  return lessons;
}

// Generate a realistic description from the course title
function generateDescription(title, subject, level) {
  const intros = [
    `Master ${title} with this comprehensive, hands-on course.`,
    `A complete guide to ${title} — from fundamentals to advanced techniques.`,
    `Learn ${title} step by step with real-world projects and exercises.`,
    `Everything you need to know about ${title}, taught by industry experts.`,
    `Become proficient in ${title} with this top-rated, project-based course.`,
  ];
  const details = [
    `Covers all essential concepts in ${subject} with practical examples.`,
    `Includes downloadable resources, quizzes, and a certificate of completion.`,
    `Perfect for ${level === 'Beginner' ? 'beginners with no prior experience' : level === 'Expert' ? 'experienced professionals looking to advance' : 'learners at any level of expertise'}.`,
    `Updated for 2024 with the latest industry practices and tools.`,
    `Join thousands of students who have already transformed their careers.`,
  ];
  const idx1 = Math.abs(title.length * 7) % intros.length;
  const idx2 = Math.abs(title.length * 3) % details.length;
  return `${intros[idx1]} ${details[idx2]}`;
}

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing courses
    await Course.deleteMany({});
    console.log('🗑️  Cleared existing courses');

    const courses = [];

    await new Promise((resolve, reject) => {
      fs.createReadStream(CSV_PATH)
        .pipe(csv())
        .on('data', (row) => {
          const price = row.is_paid === 'True'
            ? parseFloat(row.price) || 0
            : 0;

          // Deterministic rating based on reviews and subscribers
          const baseRating = 3.5 + ((parseInt(row.num_reviews) || 0) % 15) / 10;
          const rating = Math.min(5, Math.round(baseRating * 100) / 100);

          const courseId = row.course_id || Math.random().toString(36).slice(2);
          const level = row.level || 'All Levels';
          const subject = row.subject || 'General';

          const courseTitle = row.course_title || 'Untitled Course';
          const courseDuration = parseFloat(row.content_duration) || 0;
          const videos = CATEGORY_VIDEOS[subject] || CATEGORY_VIDEOS['Web Development'];

          courses.push({
            title: courseTitle,
            description: generateDescription(courseTitle, subject, level),
            instructor: row.instructor || 'Expert Instructor',
            category: subject,
            subcategory: '',
            level,
            price,
            rating,
            numReviews: parseInt(row.num_reviews) || 0,
            enrollments: parseInt(row.num_subscribers) || 0,
            duration: courseDuration,
            thumbnail: getCategoryImage(courseTitle, subject),
            tags: [subject, level, ...(courseTitle).split(/[\s:,]+/).filter(w => w.length > 3).slice(0, 3)].filter(Boolean),
            videoUrl: videos[hashTitle(courseTitle) % videos.length],
            lessons: generateLessons(courseTitle, subject, courseDuration)
          });
        })
        .on('end', resolve)
        .on('error', reject);
    });

    if (courses.length === 0) {
      console.log('⚠️  No courses found in CSV');
      process.exit(0);
    }

    // Bulk insert in batches of 500
    const batchSize = 500;
    for (let i = 0; i < courses.length; i += batchSize) {
      const batch = courses.slice(i, i + batchSize);
      await Course.insertMany(batch);
      console.log(`📦 Inserted batch ${Math.floor(i / batchSize) + 1} (${batch.length} courses)`);
    }

    // Print category distribution
    const categories = {};
    courses.forEach(c => {
      categories[c.category] = (categories[c.category] || 0) + 1;
    });
    console.log('\n📊 Category distribution:');
    Object.entries(categories).sort((a, b) => b[1] - a[1]).forEach(([cat, count]) => {
      console.log(`   ${cat}: ${count} courses`);
    });

    console.log(`\n🎉 Successfully seeded ${courses.length} courses!`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    process.exit(1);
  }
}

seed();
