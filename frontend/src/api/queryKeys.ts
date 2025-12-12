export const queryKeys = {
  // Categories
  categories: {
    all: ["categories"] as const,
    list: () => [...queryKeys.categories.all, "list"] as const,
    detail: (id: string) =>
      [...queryKeys.categories.all, "detail", id] as const,
  },

  // Expenses
  expenses: {
    all: ["expenses"] as const,
    list: (filters = {}) =>
      [...queryKeys.expenses.all, "list", filters] as const,
    paginated: (page: number, limit: number) =>
      [...queryKeys.expenses.all, "paginated", page, limit] as const,
    detail: (id: string) => [...queryKeys.expenses.all, "detail", id] as const,
    history: () => [...queryKeys.expenses.all, "history"] as const,
  },

  // Reports
  reports: {
    all: ["reports"] as const,
    monthly: (year: number, month: number) =>
      [...queryKeys.reports.all, "monthly", year, month] as const,
    totals: (year: number, month: number) =>
      [...queryKeys.reports.all, "totals", year, month] as const,
    categoryTotals: (year: number, month: number) =>
      [...queryKeys.reports.all, "categoryTotals", year, month] as const,
  },
};
