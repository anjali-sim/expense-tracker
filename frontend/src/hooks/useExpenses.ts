import {
  useQuery,
  useMutation,
  useQueryClient,
  useInfiniteQuery,
  queryOptions,
  keepPreviousData,
  UseQueryResult,
  UseMutationResult,
} from "@tanstack/react-query";
import * as expenseApi from "../api/expenseApi";
import { queryKeys } from "../api/queryKeys";
import type {
  Category,
  Expense,
  MonthlyReport,
  MonthlyTotals,
  CategoryTotal,
  PaginatedResponse,
} from "../api/expenseApi";

// ==================== CATEGORIES QUERIES ====================

export const useCategories = (): UseQueryResult<Category[], Error> => {
  const options = queryOptions({
    queryKey: queryKeys.categories.list(),
    queryFn: expenseApi.fetchCategories,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
  });
  return useQuery(options);
};

export const useCategoryDetail = (
  id: string
): UseQueryResult<Category, Error> => {
  const options = queryOptions({
    queryKey: queryKeys.categories.detail(id),
    queryFn: () => expenseApi.fetchCategoryById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
  return useQuery(options);
};

// ==================== CATEGORIES MUTATIONS ====================

export const useCreateCategory = (): UseMutationResult<
  Category,
  Error,
  Partial<Category>
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: expenseApi.createCategory,
    onSuccess: (data) => {
      // Invalidate and refetch categories
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.list() });

      // Or use optimistic update pattern
      queryClient.setQueryData(
        queryKeys.categories.list(),
        (old: Category[] | undefined) => {
          return old ? [...old, data] : [data];
        }
      );
    },
    onError: (error) => {
      console.error("Failed to create category:", error);
    },
  });
};

export const useUpdateCategory = (): UseMutationResult<
  Category,
  Error,
  { id: string; category: Partial<Category> }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, category }) => expenseApi.updateCategory(id, category),
    onMutate: async ({ id, category }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({
        queryKey: queryKeys.categories.list(),
      });

      // Snapshot old data
      const previousCategories = queryClient.getQueryData(
        queryKeys.categories.list()
      );

      // Optimistically update
      queryClient.setQueryData(
        queryKeys.categories.list(),
        (old: Category[] | undefined) =>
          old?.map((cat) => (cat._id === id ? { ...cat, ...category } : cat))
      );

      return { previousCategories };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousCategories) {
        queryClient.setQueryData(
          queryKeys.categories.list(),
          context.previousCategories
        );
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.list() });
    },
  });
};

export const useDeleteCategory = (): UseMutationResult<void, Error, string> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: expenseApi.deleteCategory,
    onSuccess: (_, id) => {
      queryClient.setQueryData(
        queryKeys.categories.list(),
        (old: Category[] | undefined) => old?.filter((cat) => cat._id !== id)
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.list() });
    },
  });
};

// ==================== EXPENSES QUERIES ====================

export const useExpenses = (
  filters: Record<string, any> = {}
): UseQueryResult<PaginatedResponse<Expense>, Error> => {
  return useQuery({
    queryKey: queryKeys.expenses.list(filters),
    queryFn: () => expenseApi.fetchExpenses(filters),
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 10 * 60 * 1000,
    placeholderData: keepPreviousData,
  });
};

export const useExpensesPaginated = (
  page: number = 1,
  limit: number = 10
): UseQueryResult<PaginatedResponse<Expense>, Error> => {
  return useQuery({
    queryKey: queryKeys.expenses.paginated(page, limit),
    queryFn: () => expenseApi.fetchExpenses({ page, limit }),
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    placeholderData: keepPreviousData, // Keep previous data while fetching new
  });
};

export const useExpenseDetail = (
  id: string
): UseQueryResult<Expense, Error> => {
  return useQuery({
    queryKey: queryKeys.expenses.detail(id),
    queryFn: () => expenseApi.fetchExpenseById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  });
};

// Infinite scroll query
export const useExpenseHistory = () => {
  return useInfiniteQuery({
    queryKey: queryKeys.expenses.history(),
    queryFn: ({ pageParam = 0 }) =>
      expenseApi.fetchExpenseHistory(pageParam, 10),
    getNextPageParam: (lastPage) => {
      if (!lastPage.hasMore) return undefined;
      return lastPage.nextPage;
    },
    initialPageParam: 0,
    staleTime: 1 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

// ==================== EXPENSES MUTATIONS ====================

export const useCreateExpense = (): UseMutationResult<
  Expense,
  Error,
  Partial<Expense>
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: expenseApi.createExpense,
    onMutate: async (newExpense) => {
      // Cancel refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.expenses.all });

      // Snapshot old data
      const previousExpenses = queryClient.getQueryData(
        queryKeys.expenses.list({})
      );

      // Optimistically add new expense
      queryClient.setQueryData(
        queryKeys.expenses.list({}),
        (old: PaginatedResponse<Expense> | undefined) => {
          if (!old) return old;
          return {
            ...old,
            data: [newExpense as Expense, ...old.data],
          };
        }
      );

      return { previousExpenses };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousExpenses) {
        queryClient.setQueryData(
          queryKeys.expenses.list({}),
          context.previousExpenses
        );
      }
    },
    onSuccess: () => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.reports.all });
    },
  });
};

export const useUpdateExpense = (): UseMutationResult<
  Expense,
  Error,
  { id: string; expense: Partial<Expense> }
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, expense }) => expenseApi.updateExpense(id, expense),
    onMutate: async ({ id, expense }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.expenses.all });

      const previousExpenses = queryClient.getQueryData(
        queryKeys.expenses.list({})
      );

      // Optimistic update
      queryClient.setQueryData(
        queryKeys.expenses.list({}),
        (old: PaginatedResponse<Expense> | undefined) => {
          if (!old) return old;
          return {
            ...old,
            data: old.data.map((exp) =>
              exp._id === id ? { ...exp, ...expense } : exp
            ),
          };
        }
      );

      return { previousExpenses };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousExpenses) {
        queryClient.setQueryData(
          queryKeys.expenses.list({}),
          context.previousExpenses
        );
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.reports.all });
    },
  });
};

export const useDeleteExpense = (): UseMutationResult<void, Error, string> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: expenseApi.deleteExpense,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.expenses.all });

      const previousExpenses = queryClient.getQueryData(
        queryKeys.expenses.list({})
      );

      // Optimistic delete
      queryClient.setQueryData(
        queryKeys.expenses.list({}),
        (old: PaginatedResponse<Expense> | undefined) => {
          if (!old) return old;
          return {
            ...old,
            data: old.data.filter((exp) => exp._id !== id),
          };
        }
      );

      return { previousExpenses };
    },
    onError: (_err, _variables, context) => {
      if (context?.previousExpenses) {
        queryClient.setQueryData(
          queryKeys.expenses.list({}),
          context.previousExpenses
        );
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.reports.all });
    },
  });
};

// ==================== REPORTS QUERIES (PARALLEL) ====================

export const useMonthlyReport = (
  year: number,
  month: number
): UseQueryResult<MonthlyReport[], Error> => {
  return useQuery({
    queryKey: queryKeys.reports.monthly(year, month),
    queryFn: () => expenseApi.fetchMonthlyReport(year, month),
    enabled: !!year && !!month,
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000,
    refetchInterval: 30 * 1000, // Refetch every 30 seconds to keep data fresh
    refetchIntervalInBackground: true, // Keep refetching even when tab is not focused
  });
};

export const useMonthlyTotals = (
  year: number,
  month: number
): UseQueryResult<MonthlyTotals, Error> => {
  return useQuery({
    queryKey: queryKeys.reports.totals(year, month),
    queryFn: () => expenseApi.fetchMonthlyTotals(year, month),
    enabled: !!year && !!month,
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
};

export const useCategoryTotals = (
  year: number,
  month: number
): UseQueryResult<CategoryTotal[], Error> => {
  return useQuery({
    queryKey: queryKeys.reports.categoryTotals(year, month),
    queryFn: () => expenseApi.fetchCategoryTotals(year, month),
    enabled: !!year && !!month,
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
};

// Parallel query for dashboard - runs all 3 reports in parallel
export const useDashboardData = (year: number, month: number) => {
  const monthlyReport = useMonthlyReport(year, month);
  const totals = useMonthlyTotals(year, month);
  const categoryTotals = useCategoryTotals(year, month);

  return {
    monthlyReport,
    totals,
    categoryTotals,
    isLoading:
      monthlyReport.isLoading || totals.isLoading || categoryTotals.isLoading,
    isError: monthlyReport.isError || totals.isError || categoryTotals.isError,
    error: monthlyReport.error || totals.error || categoryTotals.error,
  };
};
