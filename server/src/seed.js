// Seeds a demo user with transactions and budgets across the last few months.
// Run with:  npm run seed
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Transaction from './models/Transaction.js';
import Budget from './models/Budget.js';

function dateInMonth(monthsAgo, day) {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsAgo);
  d.setDate(day);
  return d;
}

const rnd = (min, max) => Math.round(min + Math.random() * (max - min));

async function run() {
  await connectDB(process.env.MONGODB_URI);

  console.log('[seed] Clearing demo user data...');
  const existing = await User.findOne({ email: 'demo@expense.com' });
  if (existing) {
    await Transaction.deleteMany({ user: existing._id });
    await Budget.deleteMany({ user: existing._id });
    await existing.deleteOne();
  }

  console.log('[seed] Creating demo user...');
  const user = await User.create({
    name: 'Demo User',
    email: 'demo@expense.com',
    password: 'demo123',
    currency: 'INR',
  });

  console.log('[seed] Creating transactions...');
  const expenseCats = ['food', 'groceries', 'transport', 'shopping', 'bills', 'entertainment', 'health'];
  const docs = [];

  for (let monthsAgo = 0; monthsAgo < 5; monthsAgo++) {
    // Monthly salary (recurring)
    docs.push({
      user: user._id,
      type: 'income',
      amount: 55000,
      category: 'salary',
      note: 'Monthly salary',
      date: dateInMonth(monthsAgo, 1),
      recurring: true,
      recurrence: 'monthly',
    });
    // Rent (recurring)
    docs.push({
      user: user._id,
      type: 'expense',
      amount: 15000,
      category: 'rent',
      note: 'House rent',
      date: dateInMonth(monthsAgo, 3),
      recurring: true,
      recurrence: 'monthly',
    });
    // Random everyday expenses
    const n = rnd(8, 14);
    for (let i = 0; i < n; i++) {
      const cat = expenseCats[rnd(0, expenseCats.length - 1)];
      docs.push({
        user: user._id,
        type: 'expense',
        amount: rnd(150, 3500),
        category: cat,
        note: '',
        date: dateInMonth(monthsAgo, rnd(4, 27)),
      });
    }
  }
  await Transaction.insertMany(docs);

  console.log('[seed] Creating budgets...');
  await Budget.insertMany([
    { user: user._id, category: 'food', limit: 8000, month: null },
    { user: user._id, category: 'shopping', limit: 6000, month: null },
    { user: user._id, category: 'entertainment', limit: 3000, month: null },
    { user: user._id, category: 'transport', limit: 4000, month: null },
  ]);

  console.log('\n  Seed complete!');
  console.log('  ----------------------------------------');
  console.log('  Demo login:  demo@expense.com / demo123');
  console.log(`  Transactions: ${docs.length}`);
  console.log('  ----------------------------------------\n');

  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error('[seed] Failed:', err);
  process.exit(1);
});
