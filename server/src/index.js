import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import { connectDB } from './config/db.js';
import { CATEGORIES } from './constants/categories.js';
import authRoutes from './routes/auth.js';
import transactionRoutes from './routes/transactions.js';
import budgetRoutes from './routes/budgets.js';
import statsRoutes from './routes/stats.js';

const app = express(); 

app.use(cors());
// Larger limit so base64 receipt photos fit in the JSON body.
app.use(express.json({ limit: '8mb' }));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.get('/api/categories', (req, res) => res.json(CATEGORIES));

app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/stats', statsRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

const PORT = process.env.PORT || 5001;
connectDB(process.env.MONGODB_URI).then(() => {
  app.listen(PORT, () => console.log(`[API] Expense Tracker server on http://localhost:${PORT}`));
});
