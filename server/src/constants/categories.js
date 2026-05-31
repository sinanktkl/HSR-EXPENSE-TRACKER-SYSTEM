// Shared category catalog. The app mirrors this list (icons live on the client).
// `kind` limits a category to income, expense, or both.
export const CATEGORIES = [
  { key: 'salary', label: 'Salary', kind: 'income' },
  { key: 'business', label: 'Business', kind: 'income' },
  { key: 'gift', label: 'Gift', kind: 'income' },
  { key: 'investment', label: 'Investment', kind: 'both' },
  { key: 'food', label: 'Food & Dining', kind: 'expense' },
  { key: 'groceries', label: 'Groceries', kind: 'expense' },
  { key: 'transport', label: 'Transport', kind: 'expense' },
  { key: 'shopping', label: 'Shopping', kind: 'expense' },
  { key: 'bills', label: 'Bills & Utilities', kind: 'expense' },
  { key: 'rent', label: 'Rent', kind: 'expense' },
  { key: 'health', label: 'Health', kind: 'expense' },
  { key: 'entertainment', label: 'Entertainment', kind: 'expense' },
  { key: 'education', label: 'Education', kind: 'expense' },
  { key: 'travel', label: 'Travel', kind: 'expense' },
  { key: 'other', label: 'Other', kind: 'both' },
];

export const CATEGORY_KEYS = CATEGORIES.map((c) => c.key);
