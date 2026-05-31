import express from 'express';
import Budget from '../models/Budget.js';
import Transaction from '../models/Transaction.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

function monthRange(month) {
  const [y, m] = month.split('-').map(Number);
  return { start: new Date(y, m - 1, 1), end: new Date(y, m, 1) };
}

// GET /api/budgets?month=YYYY-MM  -> budgets with spent + remaining for that month
router.get('/', async (req, res) => {
  const month = req.query.month || new Date().toISOString().slice(0, 7);
  const { start, end } = monthRange(month);

  // Budgets that apply this month: recurring (month=null) or this specific month.
  const budgets = await Budget.find({
    user: req.user._id,
    $or: [{ month: null }, { month }],
  });

  // Sum expenses per category for the month.
  const spentAgg = await Transaction.aggregate([
    { $match: { user: req.user._id, type: 'expense', date: { $gte: start, $lt: end } } },
    { $group: { _id: '$category', total: { $sum: '$amount' } } },
  ]);
  const spentByCat = Object.fromEntries(spentAgg.map((s) => [s._id, s.total]));

  const result = budgets.map((b) => {
    const spent = spentByCat[b.category] || 0;
    return {
      _id: b._id,
      category: b.category,
      limit: b.limit,
      month: b.month,
      spent,
      remaining: b.limit - spent,
      percent: b.limit ? Math.round((spent / b.limit) * 100) : 0,
    };
  });
  res.json({ month, budgets: result });
});

// POST /api/budgets  { category, limit, month? }  -> upsert
router.post('/', async (req, res) => {
  try {
    const { category, limit, month = null } = req.body;
    if (!category || limit == null) {
      return res.status(400).json({ message: 'category and limit are required' });
    }
    const budget = await Budget.findOneAndUpdate(
      { user: req.user._id, category, month },
      { user: req.user._id, category, limit, month },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.status(201).json(budget);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/budgets/:id
router.delete('/:id', async (req, res) => {
  const b = await Budget.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!b) return res.status(404).json({ message: 'Budget not found' });
  res.json({ message: 'Deleted' });
});

export default router;
