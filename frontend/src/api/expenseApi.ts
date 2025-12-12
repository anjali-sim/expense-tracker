import axiosInstance from "./axiosInstance";

// Type definitions
export interface Category {
  _id: string;
  name: string;
  color?: string;
  icon?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Expense {
  _id: string;
  title: string;
  amount: number;
  category: Category | string;
  date: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface MonthlyReport {
  date: string;
  total: number;
}

export interface MonthlyTotals {
  totalAmount: number;
  expenseCount: number;
  categoryCount: number;
}

export interface CategoryTotal {
  category: Category;
  total: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  limit: number;
  totalPages: number;
  total: number;
}

export interface InfiniteExpenseResponse {
  data: Expense[];
  nextPage?: number;
  hasMore: boolean;
}

// ==================== CATEGORIES ====================

export const fetchCategories = async (): Promise<Category[]> => {
  const { data } = await axiosInstance.get("/categories");
  return data;
};

export const fetchCategoryById = async (id: string): Promise<Category> => {
  const { data } = await axiosInstance.get(`/categories/${id}`);
  return data;
};

export const createCategory = async (
  category: Partial<Category>
): Promise<Category> => {
  const { data } = await axiosInstance.post("/categories", category);
  return data;
};

export const updateCategory = async (
  id: string,
  category: Partial<Category>
): Promise<Category> => {
  const { data } = await axiosInstance.put(`/categories/${id}`, category);
  return data;
};

export const deleteCategory = async (id: string): Promise<void> => {
  await axiosInstance.delete(`/categories/${id}`);
};

// ==================== EXPENSES ====================

export const fetchExpenses = async (
  params?: Record<string, any>
): Promise<PaginatedResponse<Expense>> => {
  const { data } = await axiosInstance.get("/expenses", { params });
  return data;
};

export const fetchExpenseById = async (id: string): Promise<Expense> => {
  const { data } = await axiosInstance.get(`/expenses/${id}`);
  return data;
};

export const createExpense = async (
  expense: Partial<Expense>
): Promise<Expense> => {
  const { data } = await axiosInstance.post("/expenses", expense);
  return data;
};

export const updateExpense = async (
  id: string,
  expense: Partial<Expense>
): Promise<Expense> => {
  const { data } = await axiosInstance.put(`/expenses/${id}`, expense);
  return data;
};

export const deleteExpense = async (id: string): Promise<void> => {
  await axiosInstance.delete(`/expenses/${id}`);
};

// ==================== MONTHLY REPORTS ====================

export const fetchMonthlyReport = async (
  year: number,
  month: number
): Promise<MonthlyReport[]> => {
  const { data } = await axiosInstance.get("/reports/monthly", {
    params: { year, month },
  });
  return data;
};

export const fetchMonthlyTotals = async (
  year: number,
  month: number
): Promise<MonthlyTotals> => {
  const { data } = await axiosInstance.get("/reports/totals", {
    params: { year, month },
  });
  return data;
};

export const fetchCategoryTotals = async (
  year: number,
  month: number
): Promise<CategoryTotal[]> => {
  const { data } = await axiosInstance.get("/reports/category-totals", {
    params: { year, month },
  });
  return data;
};

// ==================== EXPENSE HISTORY (INFINITE) ====================

export const fetchExpenseHistory = async (
  pageParam = 0,
  limit = 10
): Promise<InfiniteExpenseResponse> => {
  const { data } = await axiosInstance.get("/expenses/history", {
    params: { skip: pageParam, limit },
  });
  return data;
};
