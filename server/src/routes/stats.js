import express from 'express';
import Transaction from '../models/Transaction.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

function monthRange(month) {
  const [y, m] = month.split('-').map(Number);
  return { start: new Date(y, m - 1, 1), end: new Date(y, m, 1) };
}

// GET /api/stats/summary?month=YYYY-MM
// -> totals + per-category expense breakdown for the month
router.get('/summary', async (req, res) => {
  const month = req.query.month || new Date().toISOString().slice(0, 7);
  const { start, end } = monthRange(month);

  const txs = await Transaction.find({
    user: req.user._id,
    date: { $gte: start, $lt: end },
  });

  let income = 0;
  let expense = 0;
  const byCategory = {};
  for (const t of txs) {
    if (t.type === 'income') income += t.amount;
    else {
      expense += t.amount;
      byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
    }
  }

  const categories = Object.entries(byCategory)
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total);

  res.json({
    month,
    income,
    expense,
    balance: income - expense,
    count: txs.length,
    categories,
  });
});

// GET /api/stats/trend?months=6  -> income/expense per month for last N months
router.get('/trend', async (req, res) => {
  const months = Math.min(Number(req.query.months) || 6, 12);
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1);

  const agg = await Transaction.aggregate([
    { $match: { user: req.user._id, date: { $gte: start } } },
    {
      $group: {
        _id: { y: { $year: '$date' }, m: { $month: '$date' }, type: '$type' },
        total: { $sum: '$amount' },
      },
    },
  ]);

  // Build an ordered list of the last N months.
  const buckets = [];
  for (let i = 0; i < months; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - (months - 1) + i, 1);
    buckets.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: d.toLocaleString('en-US', { month: 'short' }),
      income: 0,
      expense: 0,
    });
  }
  const byKey = Object.fromEntries(buckets.map((b) => [b.key, b]));
  for (const row of agg) {
    const key = `${row._id.y}-${String(row._id.m).padStart(2, '0')}`;
    if (byKey[key]) byKey[key][row._id.type] = row.total;
  }

  res.json({ trend: buckets });
});

export default router;
