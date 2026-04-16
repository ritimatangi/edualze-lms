// Curated, stable Unsplash image pools per category
const CATEGORY_IMAGES = {
  'Web Development': [
    'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=640&h=360&fit=crop',
  ],
  'Data Science': [
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1518186233392-c232efbf2373?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=640&h=360&fit=crop',
  ],
  'Cloud Computing': [
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=640&h=360&fit=crop',
  ],
  'Business Finance': [
    'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=640&h=360&fit=crop',
  ],
  'Graphic Design': [
    'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1609921212029-bb5a28e60960?w=640&h=360&fit=crop',
  ],
  'Musical Instruments': [
    'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=640&h=360&fit=crop',
  ],
  'Marketing': [
    'https://images.unsplash.com/photo-1533750349088-cd871a92f312?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1432888622747-4eb9a8efeb07?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1552664730-d307ca884978?w=640&h=360&fit=crop',
  ],
  'Personal Development': [
    'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1471107340929-a87cd0f5b5f3?w=640&h=360&fit=crop',
    'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=640&h=360&fit=crop',
  ],
};

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/**
 * Get a stable, category-relevant fallback thumbnail URL for a course.
 * Returns a deterministic image that won't change between renders.
 */
export function getFallbackThumbnail(course) {
  if (course?.thumbnail) return course.thumbnail;
  const category = course?.category || 'Web Development';
  const title = course?.title || course?._id || 'course';
  const pool = CATEGORY_IMAGES[category] || CATEGORY_IMAGES['Web Development'];
  return pool[hashString(title) % pool.length];
}
