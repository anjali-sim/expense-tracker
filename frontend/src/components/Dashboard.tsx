import { FC, useMemo, useEffect } from "react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useQueryClient } from "@tanstack/react-query";
import { useDashboardData } from "../hooks/useExpenses";
import { queryKeys } from "../api/queryKeys";
import * as expenseApi from "../api/expenseApi";
import type { MonthlyReport, CategoryTotal } from "../api/expenseApi";

const COLORS = [
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#EC4899",
];

interface DashboardProps {
  year: number;
  month: number;
}

export const Dashboard: FC<DashboardProps> = ({ year, month }) => {
  const queryClient = useQueryClient();
  const { monthlyReport, totals, categoryTotals, isLoading, isError, error } =
    useDashboardData(year, month);

  // Prefetch related data when Dashboard mounts
  useEffect(() => {
    // Prefetch categories - useful if user navigates to category manager
    queryClient.prefetchQuery({
      queryKey: queryKeys.categories.list(),
      queryFn: expenseApi.fetchCategories,
      staleTime: 5 * 60 * 1000,
    });

    // Prefetch paginated expenses - useful if user views expenses list
    queryClient.prefetchQuery({
      queryKey: queryKeys.expenses.paginated(1, 10),
      queryFn: () => expenseApi.fetchExpenses({ page: 1, limit: 10 }),
      staleTime: 1 * 60 * 1000,
    });

    // Prefetch monthly data for next month (anticipate user navigation)
    const nextMonth = month === 12 ? 1 : month + 1;
    const nextYear = month === 12 ? year + 1 : year;
    queryClient.prefetchQuery({
      queryKey: queryKeys.reports.monthly(nextYear, nextMonth),
      queryFn: () => expenseApi.fetchMonthlyReport(nextYear, nextMonth),
      staleTime: 5 * 60 * 1000,
    });
  }, [queryClient, year, month]);

  // Prepare data for category pie chart
  const categoryChartData = useMemo(() => {
    return (
      categoryTotals.data?.map((item: CategoryTotal) => ({
        name: item.category?.name || "Uncategorized",
        value: item.total,
      })) || []
    );
  }, [categoryTotals.data]);

  // Prepare data for daily bar chart
  const dailyChartData = useMemo(() => {
    return (
      monthlyReport.data?.map((item: MonthlyReport) => ({
        date: new Date(item.date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        amount: item.total,
      })) || []
    );
  }, [monthlyReport.data]);

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <p className="text-center py-8 text-gray-500">Loading dashboard...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        Error loading dashboard: {error?.message}
      </div>
    );
  }

  const totalAmount = totals.data?.totalAmount || 0;
  const categoryCount = totals.data?.categoryCount || 0;
  const expenseCount = totals.data?.expenseCount || 0;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <p className="text-gray-500 text-sm font-medium">Total Expenses</p>
          <p className="text-3xl font-bold text-primary mt-2">
            ₹{totalAmount.toFixed(2)}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-lg p-6">
          <p className="text-gray-500 text-sm font-medium">Expenses Count</p>
          <p className="text-3xl font-bold text-secondary mt-2">
            {expenseCount}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-lg p-6">
          <p className="text-gray-500 text-sm font-medium">Categories Used</p>
          <p className="text-3xl font-bold text-orange-500 mt-2">
            {categoryCount}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Expenses Bar Chart */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-bold mb-4">Daily Expenses</h3>
          {dailyChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dailyChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="amount" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-500 py-8">No data available</p>
          )}
        </div>

        {/* Category Distribution Pie Chart */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-bold mb-4">Category Distribution</h3>
          {categoryChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name}: ${(percent * 100).toFixed(0)}%`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryChartData.map((_entry: any, index: number) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(value: any) => `₹${value.toFixed(2)}`} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-gray-500 py-8">No data available</p>
          )}
        </div>
      </div>
    </div>
  );
};
