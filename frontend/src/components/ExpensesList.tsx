import { FC, useState } from "react";
import { useExpensesPaginated, useDeleteExpense } from "../hooks/useExpenses";
import type { Expense } from "../api/expenseApi";

interface ExpensesListProps {
  onEdit: (expense: Expense) => void;
}

export const ExpensesList: FC<ExpensesListProps> = ({ onEdit }) => {
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data, isLoading, isError, error } = useExpensesPaginated(page, limit);
  const deleteMutation = useDeleteExpense();

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this expense?")) {
      try {
        await deleteMutation.mutateAsync(id);
      } catch (error) {
        console.error("Failed to delete expense:", error);
      }
    }
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading expenses...</div>;
  }

  if (isError) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        Error loading expenses: {error?.message}
      </div>
    );
  }

  const expenses = data?.data || [];
  const totalPages = data?.totalPages || 1;

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-4">Expenses</h2>

      {expenses.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No expenses found</p>
      ) : (
        <>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {expenses.map((expense: Expense) => (
              <div
                key={expense._id}
                className={`flex justify-between items-center p-4 border rounded-lg ${
                  deleteMutation.isPending ? "opacity-50" : ""
                }`}
              >
                <div className="flex-1">
                  <h3 className="font-semibold">{expense.title}</h3>
                  <p className="text-sm text-gray-500">
                    {new Date(expense.date).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right mr-4">
                  <p className="font-bold text-lg">
                    ₹{expense.amount.toFixed(2)}
                  </p>
                  {expense.category && typeof expense.category !== "string" && (
                    <p className="text-sm text-gray-500">
                      {expense.category.name}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => onEdit(expense)}
                    className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 transition"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(expense._id)}
                    disabled={deleteMutation.isPending}
                    className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 disabled:bg-gray-400 transition"
                  >
                    {deleteMutation.isPending ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="mt-4 flex justify-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 transition"
            >
              Previous
            </button>
            <span className="px-4 py-2">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => (p < totalPages ? p + 1 : p))}
              disabled={page >= totalPages}
              className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100 disabled:opacity-50 transition"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
};
