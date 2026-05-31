import express from 'express';
import Transaction from '../models/Transaction.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

// GET /api/transactions?month=YYYY-MM&type=&category=
router.get('/', async (req, res) => {
  const query = { user: req.user._id };
  if (req.query.type) query.type = req.query.type;
  if (req.query.category) query.category = req.query.category;
  if (req.query.month) {
    const [y, m] = req.query.month.split('-').map(Number);
    const start = new Date(y, m - 1, 1);
    const end = new Date(y, m, 1);
    query.date = { $gte: start, $lt: end };
  }
  const items = await Transaction.find(query).sort({ date: -1, createdAt: -1 });
  res.json(items);
});

// POST /api/transactions
router.post('/', async (req, res) => {
  try {
    const { type, amount, category, note, date, recurring, recurrence, receipt } = req.body;
    if (!type || amount == null) {
      return res.status(400).json({ message: 'type and amount are required' });
    }
    const tx = await Transaction.create({
      user: req.user._id,
      type,
      amount,
      category,
      note,
      date: date || Date.now(),
      recurring: !!recurring,
      recurrence: recurring ? recurrence || 'monthly' : 'none',
      receipt: receipt || '',
    });
    res.status(201).json(tx);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/transactions/:id
router.put('/:id', async (req, res) => {
  const tx = await Transaction.findOne({ _id: req.params.id, user: req.user._id });
  if (!tx) return res.status(404).json({ message: 'Transaction not found' });

  ['type', 'amount', 'category', 'note', 'date', 'recurring', 'recurrence', 'receipt'].forEach((f) => {
    if (req.body[f] !== undefined) tx[f] = req.body[f];
  });
  if (!tx.recurring) tx.recurrence = 'none';
  await tx.save();
  res.json(tx);
});

// DELETE /api/transactions/:id
router.delete('/:id', async (req, res) => {
  const tx = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!tx) return res.status(404).json({ message: 'Transaction not found' });
  res.json({ message: 'Deleted' });
});

export default router;
