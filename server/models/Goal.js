import mongoose from 'mongoose';

const goalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['retirement', 'house', 'education', 'vehicle', 'emergency', 'travel', 'business', 'other'],
    required: true
  },
  targetAmount: { type: Number, required: true },
  targetYear: { type: Number, required: true },
  currentCorpus: { type: Number, default: 0 },
  monthlyContribution: { type: Number, default: 0 },
  expectedReturn: { type: Number, default: 12 },
  priority: { type: String, enum: ['high', 'medium', 'low'], default: 'medium' },
  isCompleted: { type: Boolean, default: false },
  roadmap: [{
    month: Number,
    year: Number,
    corpusValue: Number,
    sipAmount: Number,
    allocation: {
      equity: Number,
      debt: Number,
      gold: Number
    },
    milestone: String
  }]
}, { timestamps: true });

export default mongoose.model('Goal', goalSchema);
