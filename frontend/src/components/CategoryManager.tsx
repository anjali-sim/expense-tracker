import { FC, useState, ChangeEvent, FormEvent } from "react";
import {
  useCreateCategory,
  useDeleteCategory,
  useCategories,
} from "../hooks/useExpenses";
import type { Category } from "../api/expenseApi";

export const CategoryManager: FC = () => {
  const [newCategoryName, setNewCategoryName] = useState("");
  const { data: categories = [], isLoading, isError, error } = useCategories();
  const createMutation = useCreateCategory();
  const deleteMutation = useDeleteCategory();

  const handleAddCategory = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    try {
      await createMutation.mutateAsync({
        name: newCategoryName,
        color: "#" + Math.floor(Math.random() * 16777215).toString(16),
      });
      setNewCategoryName("");
    } catch (error) {
      console.error("Failed to create category:", error);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this category?")) {
      try {
        await deleteMutation.mutateAsync(id);
      } catch (error) {
        console.error("Failed to delete category:", error);
      }
    }
  };

  if (isError) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        Error loading categories: {error?.message}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-4">Manage Categories</h2>

      {/* Add Category Form */}
      <form onSubmit={handleAddCategory} className="mb-6 flex gap-2">
        <input
          type="text"
          value={newCategoryName}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setNewCategoryName(e.target.value)
          }
          placeholder="New category name"
          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <button
          type="submit"
          disabled={createMutation.isPending || !newCategoryName.trim()}
          className="bg-primary text-white px-6 py-2 rounded-md hover:bg-blue-600 disabled:bg-gray-400 transition"
        >
          {createMutation.isPending ? "Adding..." : "Add"}
        </button>
      </form>

      {/* Categories List */}
      {isLoading ? (
        <p className="text-center text-gray-500 py-8">Loading categories...</p>
      ) : categories.length === 0 ? (
        <p className="text-center text-gray-500 py-8">No categories yet</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((category: Category) => (
            <div
              key={category._id}
              className="flex justify-between items-center p-4 border rounded-lg hover:bg-gray-50 transition"
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-6 h-6 rounded-full"
                  style={{ backgroundColor: category.color || "#CCC" }}
                />
                <span className="font-medium">{category.name}</span>
              </div>
              <button
                onClick={() => handleDeleteCategory(category._id)}
                disabled={deleteMutation.isPending}
                className="text-red-500 hover:text-red-700 disabled:text-gray-400 transition"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
