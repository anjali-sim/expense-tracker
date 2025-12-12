import { FC, useEffect } from "react";
import { useExpenseHistory } from "../hooks/useExpenses";
import { useInView } from "../hooks/useInView";
import type { Expense } from "../api/expenseApi";

export const InfiniteExpenseHistory: FC = () => {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error,
  } = useExpenseHistory();

  const { ref, isVisible } = useInView();

  useEffect(() => {
    if (isVisible && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [isVisible, hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isLoading) {
    return <div className="text-center py-8">Loading history...</div>;
  }

  if (isError) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        Error loading history: {error?.message}
      </div>
    );
  }

  const allExpenses = data?.pages?.flatMap((page: any) => page.data) || [];

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-4">
        Expense History (Infinite Scroll)
      </h2>

      {allExpenses.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No expenses found</p>
      ) : (
        <div className="space-y-2 max-h-[600px] overflow-y-auto">
          {allExpenses.map((expense: Expense) => (
            <div
              key={expense._id}
              className="flex justify-between items-center p-4 border rounded-lg hover:bg-gray-50 transition"
            >
              <div className="flex-1">
                <h3 className="font-semibold">{expense.title}</h3>
                <p className="text-sm text-gray-500">
                  {new Date(expense.date).toLocaleDateString()}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-lg">
                  ₹{expense.amount.toFixed(2)}
                </p>
                {expense.category && typeof expense.category !== "string" && (
                  <p className="text-sm text-gray-500">
                    {expense.category.name}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Intersection Observer target */}
      <div ref={ref} className="text-center py-4">
        {isFetchingNextPage && <p className="text-blue-600">Loading more...</p>}
        {hasNextPage && !isFetchingNextPage && (
          <p className="text-gray-500">Scroll to load more</p>
        )}
        {!hasNextPage && allExpenses.length > 0 && (
          <p className="text-gray-500">No more expenses</p>
        )}
      </div>
    </div>
  );
};
