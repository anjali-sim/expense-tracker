import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen } from "@testing-library/react";
import { render } from "./test-utils";
import { Dashboard } from "../components/Dashboard";
import * as useExpensesHooks from "../hooks/useExpenses";
import { useQueryClient } from "@tanstack/react-query";

// Mock recharts to avoid rendering issues in tests
vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
  BarChart: ({ children }: any) => (
    <div data-testid="bar-chart">{children}</div>
  ),
  Bar: () => <div />,
  PieChart: ({ children }: any) => (
    <div data-testid="pie-chart">{children}</div>
  ),
  Pie: ({ data }: any) => (
    <div>{data?.map((item: any) => item.name).join(" ")}</div>
  ),
  Cell: () => <div />,
  XAxis: () => <div />,
  YAxis: () => <div />,
  CartesianGrid: () => <div />,
  Tooltip: () => <div />,
}));

// Mock hooks
vi.mock("../hooks/useExpenses", () => ({
  useDashboardData: vi.fn(),
}));

// Mock QueryClient
vi.mock("@tanstack/react-query", async () => {
  const actual = await vi.importActual("@tanstack/react-query");
  return {
    ...actual,
    useQueryClient: vi.fn(() => ({
      prefetchQuery: vi.fn(),
    })),
  };
});

describe("Dashboard", () => {
  const mockDashboardData = {
    monthlyReport: {
      data: [
        { date: "2024-01-01", total: 500 },
        { date: "2024-01-02", total: 300 },
        { date: "2024-01-03", total: 700 },
      ],
    },
    totals: {
      data: {
        totalAmount: 1500,
        expenseCount: 10,
        categoryCount: 3,
      },
    },
    categoryTotals: {
      data: [
        {
          category: { _id: "1", name: "Food", color: "#FF5733" },
          total: 800,
        },
        {
          category: { _id: "2", name: "Transport", color: "#33FF57" },
          total: 400,
        },
        {
          category: { _id: "3", name: "Entertainment", color: "#5733FF" },
          total: 300,
        },
      ],
    },
    isLoading: false,
    isError: false,
    error: null,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useExpensesHooks.useDashboardData).mockReturnValue(
      mockDashboardData as any
    );
  });

  it("should render the dashboard with data", () => {
    render(<Dashboard year={2024} month={1} />);

    expect(screen.getByText("Total Expenses")).toBeInTheDocument();
  });

  it("should display loading state", () => {
    vi.mocked(useExpensesHooks.useDashboardData).mockReturnValue({
      ...mockDashboardData,
      isLoading: true,
    } as any);

    render(<Dashboard year={2024} month={1} />);
    expect(screen.getByText("Loading dashboard...")).toBeInTheDocument();
  });

  it("should display error state", () => {
    const errorMessage = "Failed to load dashboard";
    vi.mocked(useExpensesHooks.useDashboardData).mockReturnValue({
      ...mockDashboardData,
      isLoading: false,
      isError: true,
      error: new Error(errorMessage),
    } as any);

    render(<Dashboard year={2024} month={1} />);
    expect(screen.getByText(/Error loading dashboard/)).toBeInTheDocument();
  });

  it("should display expense count", () => {
    render(<Dashboard year={2024} month={1} />);
    expect(screen.getByText("10")).toBeInTheDocument();
  });

  it("should display category count", () => {
    render(<Dashboard year={2024} month={1} />);
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("should render charts", () => {
    render(<Dashboard year={2024} month={1} />);

    expect(screen.getByTestId("bar-chart")).toBeInTheDocument();
    expect(screen.getByTestId("pie-chart")).toBeInTheDocument();
  });

  it("should handle empty data gracefully", () => {
    vi.mocked(useExpensesHooks.useDashboardData).mockReturnValue({
      monthlyReport: { data: [] },
      totals: { data: { totalAmount: 0, expenseCount: 0, categoryCount: 0 } },
      categoryTotals: { data: [] },
      isLoading: false,
      isError: false,
      error: null,
    } as any);

    render(<Dashboard year={2024} month={1} />);

    expect(screen.getByText("₹0.00")).toBeInTheDocument();
    expect(screen.getAllByText("0")).toHaveLength(2);
  });

  it("should prefetch data on mount", () => {
    const mockPrefetchQuery = vi.fn();
    const { QueryClient } = require("@tanstack/react-query");
    const queryClient = new QueryClient();
    queryClient.prefetchQuery = mockPrefetchQuery;

    vi.mocked(useQueryClient).mockReturnValue(queryClient);

    render(<Dashboard year={2024} month={1} />);

    expect(mockPrefetchQuery).toHaveBeenCalled();
  });
});
