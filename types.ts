export enum TransactionType {
  DEBIT = 'DEBIT',
  CREDIT = 'CREDIT',
}

export enum Category {
  SHOPPING = 'Shopping',
  FOOD = 'Food',
  ENTERTAINMENT = 'Entertainment',
  EDUCATION = 'Education',
  TRANSPORT = 'Transport',
  BILLS = 'Bills',
  INVESTMENT = 'Investment',
  INCOME = 'Income',
  OTHERS = 'Others',
}

export interface Transaction {
  id?: string;
  date: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: Category;
}

export interface DashboardStats {
  totalSpent: number;
  totalIncome: number;
  topCategory: string;
  topDay: string;
  dailySpending: { date: string; amount: number }[];
  categoryBreakdown: { name: string; value: number }[];
}

export const CATEGORY_COLORS: Record<Category, string> = {
  [Category.SHOPPING]: '#f472b6', // Pink 400
  [Category.FOOD]: '#fbbf24', // Amber 400
  [Category.ENTERTAINMENT]: '#c084fc', // Purple 400
  [Category.EDUCATION]: '#38bdf8', // Sky 400
  [Category.TRANSPORT]: '#a3e635', // Lime 400
  [Category.BILLS]: '#f87171', // Red 400
  [Category.INVESTMENT]: '#2dd4bf', // Teal 400
  [Category.INCOME]: '#4ade80', // Green 400
  [Category.OTHERS]: '#94a3b8', // Slate 400
};