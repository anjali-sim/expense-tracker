import { useState, FC } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { createQueryClient } from "./config/queryClient";
import { ExpenseForm } from "./components/ExpenseForm.tsx";
import { ExpensesList } from "./components/ExpensesList.tsx";
import { InfiniteExpenseHistory } from "./components/InfiniteExpenseHistory.tsx";
import { Dashboard } from "./components/Dashboard.tsx";
import { FilteredExpenses } from "./components/FilteredExpenses.tsx";
import { CategoryManager } from "./components/CategoryManager.tsx";
import "./index.css";
import type { Expense } from "./api/expenseApi";

const queryClient = createQueryClient();

const App: FC = () => {
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "expenses" | "history" | "filtered" | "categories"
  >("dashboard");
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date());

  const handleEditExpense = (expense: Expense) => {
    setSelectedExpense(expense);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setSelectedExpense(null);
    setIsFormOpen(false);
  };

  const year = selectedMonth.getFullYear();
  const month = selectedMonth.getMonth() + 1;

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-gray-100 flex flex-col">
        {/* Header */}
        <header className="bg-gradient-to-r from-primary to-blue-700 text-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-6">
            <h1 className="text-4xl font-bold">💰 Expense Tracker</h1>
            <p className="text-blue-100 mt-2">
              Manage your expenses with React Query
            </p>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-grow max-w-7xl mx-auto px-4 py-8">
          {/* Tabs Navigation */}
          <div className="mb-8 flex flex-wrap gap-2 bg-white rounded-lg shadow-lg p-4">
            {[
              { id: "dashboard" as const, label: "📊 Dashboard" },
              { id: "expenses" as const, label: "📝 Expenses" },
              { id: "history" as const, label: "📜 History" },
              { id: "filtered" as const, label: "🔍 Filtered" },
              { id: "categories" as const, label: "🏷️ Categories" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  activeTab === tab.id
                    ? "bg-primary text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Sidebar - Add Expense Form */}
            {isFormOpen && (
              <div className="lg:col-span-1">
                <ExpenseForm
                  expense={selectedExpense}
                  onClose={handleCloseForm}
                />
              </div>
            )}

            {/* Main Content Area */}
            <div className={isFormOpen ? "lg:col-span-2" : "lg:col-span-3"}>
              {/* Dashboard Tab */}
              {activeTab === "dashboard" && (
                <div className="space-y-4">
                  <div className="bg-white rounded-lg shadow-lg p-4">
                    <h3 className="font-semibold mb-2">Select Month</h3>
                    <input
                      type="month"
                      value={`${year}-${String(month).padStart(2, "0")}`}
                      onChange={(e) => {
                        const [y, m] = e.target.value.split("-");
                        setSelectedMonth(
                          new Date(parseInt(y), parseInt(m) - 1)
                        );
                      }}
                      className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <Dashboard year={year} month={month} />
                </div>
              )}

              {/* Expenses Tab */}
              {activeTab === "expenses" && (
                <div className="space-y-4">
                  <button
                    onClick={() => setIsFormOpen(true)}
                    className="w-full bg-primary text-white py-3 rounded-lg hover:bg-blue-600 font-semibold transition"
                  >
                    + Add New Expense
                  </button>
                  <ExpensesList onEdit={handleEditExpense} />
                </div>
              )}

              {/* History Tab */}
              {activeTab === "history" && <InfiniteExpenseHistory />}

              {/* Filtered Tab */}
              {activeTab === "filtered" && <FilteredExpenses />}

              {/* Categories Tab */}
              {activeTab === "categories" && <CategoryManager />}
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="bg-gray-800 text-gray-300 text-center py-4 mt-auto">
          <p className="text-sm font-semibold">React Query Demo</p>
          <p className="text-xs">
            Features: Caching • Synchronization • Error Handling • Optimistic
            Updates • Infinite Scrolling • Background Refetching
          </p>
          <p className="text-xs mt-1">© 2025 Expense Tracker Project</p>
        </footer>
      </div>

      {/* React Query DevTools */}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
};

export default App;
