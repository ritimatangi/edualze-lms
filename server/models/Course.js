const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  instructor: {
    type: String,
    default: 'Unknown Instructor'
  },
  category: {
    type: String,
    required: true,
    index: true
  },
  subcategory: {
    type: String,
    default: ''
  },
  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Expert', 'All Levels'],
    default: 'All Levels'
  },
  price: {
    type: Number,
    default: 0,
    min: 0
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  numReviews: {
    type: Number,
    default: 0
  },
  enrollments: {
    type: Number,
    default: 0
  },
  duration: {
    type: Number,
    default: 0
  },
  thumbnail: {
    type: String,
    default: ''
  },
  tags: [{
    type: String
  }],
  videoUrl: {
    type: String,
    default: ''
  },
  lessons: [{
    title: { type: String, required: true },
    duration: { type: Number, default: 0 },
    videoUrl: { type: String, default: '' },
    order: { type: Number, default: 0 }
  }]
}, {
  timestamps: true
});

// Text index for search
courseSchema.index({ title: 'text', description: 'text', category: 'text' });

module.exports = mongoose.model('Course', courseSchema);
