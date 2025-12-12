import { FC, useState, ChangeEvent } from "react";
import { useExpenses } from "../hooks/useExpenses";
import type { Expense } from "../api/expenseApi";

export const FilteredExpenses: FC = () => {
  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    category: "",
  });

  const { data, isLoading, isError, error } = useExpenses(filters);

  const handleFilterChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  if (isError) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        Error loading expenses: {error?.message}
      </div>
    );
  }

  const expenses = data?.data || [];

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-4">Filtered Expenses</h2>

      {/* Filters */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor="startDate"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Start Date
          </label>
          <input
            id="startDate"
            type="date"
            name="startDate"
            value={filters.startDate}
            onChange={handleFilterChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div>
          <label
            htmlFor="endDate"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            End Date
          </label>
          <input
            id="endDate"
            type="date"
            name="endDate"
            value={filters.endDate}
            onChange={handleFilterChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div>
          <label
            htmlFor="category"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Category
          </label>
          <input
            id="category"
            type="text"
            name="category"
            value={filters.category}
            onChange={handleFilterChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="Filter by category"
          />
        </div>
      </div>

      {isLoading ? (
        <p className="text-center text-gray-500 py-8">Filtering expenses...</p>
      ) : expenses.length === 0 ? (
        <p className="text-center text-gray-500 py-8">
          No expenses match the filters
        </p>
      ) : (
        <div className="space-y-2">
          {expenses.map((expense: Expense) => (
            <div
              key={expense._id}
              className="flex justify-between items-center p-4 border rounded-lg"
            >
              <div className="flex-1">
                <h3 className="font-semibold">{expense.title}</h3>
                <p className="text-sm text-gray-500">
                  {new Date(expense.date).toLocaleDateString()}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold">₹{expense.amount.toFixed(2)}</p>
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
    </div>
  );
};
