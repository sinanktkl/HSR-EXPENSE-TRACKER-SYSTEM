// Client category catalog — mirrors the server list and adds an Ionicons name
// + a color hint for each. Used by pickers, lists and charts.
export const CATEGORIES = [
  { key: 'salary', label: 'Salary', kind: 'income', icon: 'cash-outline', color: '#16A34A' },
  { key: 'business', label: 'Business', kind: 'income', icon: 'briefcase-outline', color: '#0EA5A4' },
  { key: 'gift', label: 'Gift', kind: 'income', icon: 'gift-outline', color: '#EC4899' },
  { key: 'investment', label: 'Investment', kind: 'both', icon: 'trending-up-outline', color: '#6366F1' },
  { key: 'food', label: 'Food & Dining', kind: 'expense', icon: 'restaurant-outline', color: '#F97316' },
  { key: 'groceries', label: 'Groceries', kind: 'expense', icon: 'cart-outline', color: '#84CC16' },
  { key: 'transport', label: 'Transport', kind: 'expense', icon: 'car-outline', color: '#0EA5E9' },
  { key: 'shopping', label: 'Shopping', kind: 'expense', icon: 'bag-handle-outline', color: '#A855F7' },
  { key: 'bills', label: 'Bills & Utilities', kind: 'expense', icon: 'receipt-outline', color: '#EAB308' },
  { key: 'rent', label: 'Rent', kind: 'expense', icon: 'home-outline', color: '#F43F5E' },
  { key: 'health', label: 'Health', kind: 'expense', icon: 'fitness-outline', color: '#10B981' },
  { key: 'entertainment', label: 'Entertainment', kind: 'expense', icon: 'game-controller-outline', color: '#8B5CF6' },
  { key: 'education', label: 'Education', kind: 'expense', icon: 'school-outline', color: '#3B82F6' },
  { key: 'travel', label: 'Travel', kind: 'expense', icon: 'airplane-outline', color: '#06B6D4' },
  { key: 'other', label: 'Other', kind: 'both', icon: 'ellipsis-horizontal-outline', color: '#64748B' },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.key, c]));

export function categoriesFor(type) {
  return CATEGORIES.filter((c) => c.kind === 'both' || c.kind === type);
}
