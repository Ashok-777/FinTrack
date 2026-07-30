import type { ExpenseCategory, IncomeSource } from '@/types/finance';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Food & Grocery',
  'Shopping',
  'Transport',
  'Entertainment',
  'Health & Medical',
  'Education',
  'Investment',
  'Bill & Subscription',
  'Travel',
  'Housing',
  'Personal Care',
  'Gifts & Donations',
  'Miscellaneous',
];

export const CATEGORY_SUBCATEGORIES: Record<ExpenseCategory, string[]> = {
  'Food & Grocery': ['Swiggy', 'Zomato', 'Grocery Store', 'Restaurant', 'Cafe', 'Snacks', 'Fruits & Vegetables', 'Other'],
  'Shopping': ['Amazon', 'Flipkart', 'Myntra', 'Meesho', 'Mall', 'Clothing', 'Electronics', 'Books', 'Other'],
  'Transport': ['Uber', 'Ola', 'Metro', 'Bus', 'Train', 'Petrol', 'Parking', 'Auto', 'Other'],
  'Entertainment': ['Netflix', 'Amazon Prime', 'Hotstar', 'PVR', 'Gaming', 'Sports', 'Concert', 'Other'],
  'Health & Medical': ['Doctor', 'Medicine', 'Hospital', 'Gym', 'Yoga', 'Lab Test', 'Insurance', 'Other'],
  'Education': ['Tuition', 'Online Course', 'Books', 'Coaching', 'School Fees', 'College', 'Other'],
  'Investment': ['Mutual Funds', 'Stocks', 'SIP', 'PPF', 'FD', 'Zerodha', 'Groww', 'Other'],
  'Bill & Subscription': ['Electricity', 'Water', 'Gas', 'Internet', 'Mobile', 'OTT', 'Other'],
  'Travel': ['Flight', 'Hotel', 'IRCTC', 'Bus', 'Vacation', 'Visa', 'Other'],
  'Housing': ['Rent', 'EMI', 'Maintenance', 'Repair', 'Furniture', 'Other'],
  'Personal Care': ['Salon', 'Spa', 'Cosmetics', 'Clothing', 'Accessories', 'Other'],
  'Gifts & Donations': ['Birthday Gift', 'Wedding Gift', 'Charity', 'Temple', 'Other'],
  'Miscellaneous': ['ATM', 'Bank Charges', 'Fine', 'Other'],
};

export const INCOME_SOURCES: IncomeSource[] = [
  'Salary',
  'Freelance',
  'Business',
  'Investment Returns',
  'Rental',
  'Gift',
  'Bonus',
  'Other',
];

export const PAYMENT_MODES = ['UPI', 'Cash', 'Card', 'Bank Transfer', 'Credit Card', 'Net Banking', 'Wallet'] as const;

export const SUBSCRIPTION_CATEGORIES = [
  'Entertainment',
  'Music',
  'Cloud Storage',
  'Productivity',
  'News',
  'Gaming',
  'Fitness',
  'Education',
  'Utilities',
  'Other',
];

export const INVESTMENT_TYPES = [
  'Stocks',
  'Mutual Funds',
  'Fixed Deposit',
  'PPF',
  'NPS',
  'Crypto',
  'Real Estate',
  'Gold',
  'Bonds',
  'Other',
] as const;

export const GOAL_CATEGORIES = [
  'Emergency Fund',
  'Vacation',
  'Gadget',
  'Vehicle',
  'Home',
  'Education',
  'Wedding',
  'Retirement',
  'Business',
  'Other',
];

export const CARD_NETWORKS = ['Visa', 'Mastercard', 'RuPay', 'Amex'] as const;
export const CARD_TYPES = ['Credit', 'Debit', 'Prepaid'] as const;

export const POPULAR_BANKS = [
  'SBI', 'HDFC', 'ICICI', 'Axis', 'Kotak', 'PNB', 'BOB', 'Canara',
  'IndusInd', 'Yes Bank', 'Federal', 'IDFC First', 'RBL', 'DBS', 'Other',
];
