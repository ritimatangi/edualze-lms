const mongoose = require('mongoose');

const interactionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  action: {
    type: String,
    enum: ['view', 'cart', 'purchase', 'complete'],
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

interactionSchema.index({ userId: 1 });
interactionSchema.index({ courseId: 1 });

module.exports = mongoose.model('Interaction', interactionSchema);
