import { FC, useState, ChangeEvent, FormEvent } from "react";
import {
  useCreateExpense,
  useUpdateExpense,
  useCategories,
} from "../hooks/useExpenses";
import type { Expense, Category } from "../api/expenseApi";

interface ExpenseFormProps {
  expense?: Expense | null;
  onClose?: () => void;
}

interface FormData {
  title: string;
  amount: number | string;
  category: string;
  notes: string;
  date: string;
}

export const ExpenseForm: FC<ExpenseFormProps> = ({
  expense = null,
  onClose,
}) => {
  const initialFormData: FormData = expense
    ? {
        title: expense.title,
        amount: expense.amount,
        category:
          typeof expense.category === "string"
            ? expense.category
            : expense.category._id,
        notes: expense.notes || "",
        date: expense.date,
      }
    : {
        title: "",
        amount: "",
        category: "",
        notes: "",
        date: new Date().toISOString().split("T")[0],
      };

  const [formData, setFormData] = useState<FormData>(initialFormData);

  const { data: categories = [], isLoading: categoriesLoading } =
    useCategories();
  const createMutation = useCreateExpense();
  const updateMutation = useUpdateExpense();

  const isLoading = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const submitData = {
        ...formData,
        amount:
          typeof formData.amount === "string"
            ? parseFloat(formData.amount)
            : formData.amount,
      };

      if (expense?._id) {
        // Update existing expense
        await updateMutation.mutateAsync({
          id: expense._id,
          expense: submitData,
        });
      } else {
        // Create new expense
        await createMutation.mutateAsync(submitData);
      }
      onClose?.();
    } catch (error) {
      console.error("Failed to save expense:", error);
    }
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "amount" ? parseFloat(value) || "" : value,
    }));
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-lg shadow-lg p-6 max-w-md"
    >
      <h2 className="text-2xl font-bold mb-4">
        {expense ? "Edit Expense" : "Add Expense"}
      </h2>

      {(createMutation.isError || updateMutation.isError) && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {
            (createMutation.error?.message ||
              updateMutation.error?.message ||
              "An error occurred") as string
          }
        </div>
      )}

      <div className="mb-4">
        <label
          htmlFor="title"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Title
        </label>
        <input
          id="title"
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="Expense title"
        />
      </div>

      <div className="mb-4">
        <label
          htmlFor="amount"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Amount
        </label>
        <input
          id="amount"
          type="number"
          name="amount"
          value={formData.amount}
          onChange={handleChange}
          required
          step="0.01"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="0.00"
        />
      </div>

      <div className="mb-4">
        <label
          htmlFor="category"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Category
        </label>
        <select
          id="category"
          name="category"
          value={formData.category}
          onChange={handleChange}
          disabled={categoriesLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">Select a category</option>
          {categories.map((cat: Category) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4">
        <label
          htmlFor="date"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Date
        </label>
        <input
          id="date"
          type="date"
          name="date"
          value={formData.date}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="mb-4">
        <label
          htmlFor="notes"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Notes (optional)
        </label>
        <textarea
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="Add any notes"
        />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isLoading}
          className="flex-1 bg-primary text-white py-2 px-4 rounded-md hover:bg-blue-600 disabled:bg-gray-400 transition"
        >
          {isLoading ? "Saving..." : "Save"}
        </button>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-300 transition"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};
