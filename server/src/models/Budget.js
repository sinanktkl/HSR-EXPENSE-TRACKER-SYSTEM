import mongoose from 'mongoose';
import { CATEGORY_KEYS } from '../constants/categories.js';

// One monthly limit per category, per user. `month` is null for an "every month"
// recurring budget; otherwise "YYYY-MM" for a one-off month.
const budgetSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: { type: String, enum: CATEGORY_KEYS, required: true },
    limit: { type: Number, required: true, min: 0 },
    month: { type: String, default: null }, // null = applies every month
  },
  { timestamps: true }
);

budgetSchema.index({ user: 1, category: 1, month: 1 }, { unique: true });

export default mongoose.model('Budget', budgetSchema);
