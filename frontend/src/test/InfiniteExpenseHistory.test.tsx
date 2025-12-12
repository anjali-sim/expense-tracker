import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import { render } from "./test-utils";
import { InfiniteExpenseHistory } from "../components/InfiniteExpenseHistory";
import * as useExpensesHooks from "../hooks/useExpenses";
import * as useInViewHooks from "../hooks/useInView";

// Mock the hooks
vi.mock("../hooks/useExpenses", () => ({
  useExpenseHistory: vi.fn(),
}));

vi.mock("../hooks/useInView", () => ({
  useInView: vi.fn(),
}));

describe("InfiniteExpenseHistory", () => {
  const mockExpenses = [
    {
      _id: "1",
      title: "Lunch",
      amount: 15.5,
      category: {
        _id: "cat1",
        name: "Food",
        color: "#FF5733",
      },
      date: "2023-12-01T12:00:00Z",
    },
    {
      _id: "2",
      title: "Bus ticket",
      amount: 5.0,
      category: {
        _id: "cat2",
        name: "Transport",
        color: "#33FF57",
      },
      date: "2023-12-02T08:00:00Z",
    },
  ];

  const mockData = {
    pages: [
      {
        data: mockExpenses,
        hasMore: false,
      },
    ],
    pageParams: [0],
  };

  const createMockReturnValue = (overrides: any = {}) => ({
    data: mockData,
    fetchNextPage: vi.fn(),
    hasNextPage: false,
    isFetchingNextPage: false,
    isLoading: false,
    isError: false,
    error: null,
    isPending: false,
    isLoadingError: false,
    isRefetchError: false,
    isFetchNextPageError: false,
    dataUpdatedAt: 0,
    errorUpdatedAt: 0,
    failureCount: 0,
    failureReason: null,
    errorUpdateCount: 0,
    isFetched: true,
    isFetchedAfterMount: true,
    isFetching: false,
    isPaused: false,
    isPlaceholderData: false,
    isRefetching: false,
    isStale: false,
    isSuccess: true,
    refetch: vi.fn(),
    status: "success",
    ...overrides,
  });

  beforeEach(() => {
    vi.clearAllMocks();

    // Default mock implementations
    vi.mocked(useExpensesHooks.useExpenseHistory).mockReturnValue(
      createMockReturnValue()
    );

    vi.mocked(useInViewHooks.useInView).mockReturnValue({
      ref: { current: null },
      isVisible: false,
    });
  });

  it("renders loading state", () => {
    vi.mocked(useExpensesHooks.useExpenseHistory).mockReturnValue(
      createMockReturnValue({
        data: undefined,
        isLoading: true,
        isPending: true,
        isSuccess: false,
        status: "pending",
      })
    );

    render(<InfiniteExpenseHistory />);

    expect(screen.getByText("Loading history...")).toBeInTheDocument();
  });

  it("renders error state", () => {
    const errorMessage = "Failed to fetch expenses";
    vi.mocked(useExpensesHooks.useExpenseHistory).mockReturnValue(
      createMockReturnValue({
        data: undefined,
        isError: true,
        isSuccess: false,
        error: new Error(errorMessage),
        status: "error",
      })
    );

    render(<InfiniteExpenseHistory />);

    expect(
      screen.getByText(`Error loading history: ${errorMessage}`)
    ).toBeInTheDocument();
  });

  it("renders empty state", () => {
    vi.mocked(useExpensesHooks.useExpenseHistory).mockReturnValue(
      createMockReturnValue({
        data: { pages: [], pageParams: [] },
      })
    );

    render(<InfiniteExpenseHistory />);

    expect(screen.getByText("No expenses found")).toBeInTheDocument();
  });

  it("renders expenses correctly", () => {
    render(<InfiniteExpenseHistory />);

    expect(
      screen.getByText("Expense History (Infinite Scroll)")
    ).toBeInTheDocument();
    expect(screen.getByText("Lunch")).toBeInTheDocument();
    expect(screen.getByText("₹15.50")).toBeInTheDocument();
    expect(screen.getByText("Food")).toBeInTheDocument();
    expect(screen.getByText("Bus ticket")).toBeInTheDocument();
    expect(screen.getByText("₹5.00")).toBeInTheDocument();
    expect(screen.getByText("Transport")).toBeInTheDocument();
  });

  it("shows 'No more expenses' when no more pages", () => {
    render(<InfiniteExpenseHistory />);

    expect(screen.getByText("No more expenses")).toBeInTheDocument();
  });

  it("shows 'Scroll to load more' when has next page", () => {
    vi.mocked(useExpensesHooks.useExpenseHistory).mockReturnValue(
      createMockReturnValue({
        hasNextPage: true,
      })
    );

    render(<InfiniteExpenseHistory />);

    expect(screen.getByText("Scroll to load more")).toBeInTheDocument();
  });

  it("shows 'Loading more...' when fetching next page", () => {
    vi.mocked(useExpensesHooks.useExpenseHistory).mockReturnValue(
      createMockReturnValue({
        hasNextPage: true,
        isFetchingNextPage: true,
      })
    );

    render(<InfiniteExpenseHistory />);

    expect(screen.getByText("Loading more...")).toBeInTheDocument();
  });

  it("calls fetchNextPage when element becomes visible and has next page", async () => {
    const mockFetchNextPage = vi.fn();
    vi.mocked(useExpensesHooks.useExpenseHistory).mockReturnValue(
      createMockReturnValue({
        fetchNextPage: mockFetchNextPage,
        hasNextPage: true,
      })
    );

    // Initially not visible
    vi.mocked(useInViewHooks.useInView).mockReturnValue({
      ref: { current: null },
      isVisible: false,
    });

    const { rerender } = render(<InfiniteExpenseHistory />);

    // Make it visible
    vi.mocked(useInViewHooks.useInView).mockReturnValue({
      ref: { current: document.createElement("div") },
      isVisible: true,
    });

    rerender(<InfiniteExpenseHistory />);

    await waitFor(() => {
      expect(mockFetchNextPage).toHaveBeenCalledTimes(1);
    });
  });

  it("does not call fetchNextPage when already fetching", () => {
    const mockFetchNextPage = vi.fn();
    vi.mocked(useExpensesHooks.useExpenseHistory).mockReturnValue(
      createMockReturnValue({
        fetchNextPage: mockFetchNextPage,
        hasNextPage: true,
        isFetchingNextPage: true,
      })
    );

    vi.mocked(useInViewHooks.useInView).mockReturnValue({
      ref: { current: document.createElement("div") },
      isVisible: true,
    });

    render(<InfiniteExpenseHistory />);

    expect(mockFetchNextPage).not.toHaveBeenCalled();
  });

  it("handles category as string", () => {
    const expensesWithStringCategory = [
      {
        _id: "1",
        title: "Lunch",
        amount: 15.5,
        category: "Food", // string instead of object
        date: "2023-12-01T12:00:00Z",
      },
    ];

    vi.mocked(useExpensesHooks.useExpenseHistory).mockReturnValue(
      createMockReturnValue({
        data: {
          pages: [
            {
              data: expensesWithStringCategory,
              hasMore: false,
            },
          ],
          pageParams: [0],
        },
      })
    );

    render(<InfiniteExpenseHistory />);

    expect(screen.getByText("Lunch")).toBeInTheDocument();
    expect(screen.getByText("₹15.50")).toBeInTheDocument();
    // Should not show category name since it's a string
    expect(screen.queryByText("Food")).not.toBeInTheDocument();
  });
});
