import mongoose from 'mongoose';
import { CATEGORY_KEYS } from '../constants/categories.js';

const transactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['income', 'expense'], required: true },
    amount: { type: Number, required: true, min: 0 },
    category: { type: String, enum: CATEGORY_KEYS, default: 'other' },
    note: { type: String, default: '' },
    date: { type: Date, required: true, default: Date.now },

    // Recurring metadata
    recurring: { type: Boolean, default: false },
    recurrence: { type: String, enum: ['none', 'daily', 'weekly', 'monthly'], default: 'none' },

    // Receipt photo (data URI / remote URL). OCR is faked on the client.
    receipt: { type: String, default: '' },
  },
  { timestamps: true }
);

transactionSchema.index({ user: 1, date: -1 });

export default mongoose.model('Transaction', transactionSchema);
