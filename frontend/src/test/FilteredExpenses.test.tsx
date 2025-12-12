import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { render } from "./test-utils";
import { FilteredExpenses } from "../components/FilteredExpenses";
import * as useExpensesHooks from "../hooks/useExpenses";
import type { Expense } from "../api/expenseApi";

// Mock the hooks
vi.mock("../hooks/useExpenses", () => ({
  useExpenses: vi.fn(),
}));

describe("FilteredExpenses", () => {
  const mockExpenses: Expense[] = [
    {
      _id: "1",
      title: "Groceries",
      amount: 500,
      category: { _id: "1", name: "Food", color: "#FF5733" },
      date: "2024-01-15",
    },
    {
      _id: "2",
      title: "Gas",
      amount: 200,
      category: { _id: "2", name: "Transport", color: "#33FF57" },
      date: "2024-01-10",
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useExpensesHooks.useExpenses).mockReturnValue({
      data: { data: mockExpenses },
      isLoading: false,
      isError: false,
      error: null,
    } as any);
  });

  it("should render the component with title", () => {
    render(<FilteredExpenses />);
    expect(screen.getByText("Filtered Expenses")).toBeInTheDocument();
  });

  it("should render filter inputs", () => {
    render(<FilteredExpenses />);

    expect(screen.getByLabelText(/Start Date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/End Date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Category/i)).toBeInTheDocument();
  });

  it("should display loading state", () => {
    vi.mocked(useExpensesHooks.useExpenses).mockReturnValue({
      data: null,
      isLoading: true,
      isError: false,
      error: null,
    } as any);

    render(<FilteredExpenses />);
    expect(screen.getByText("Filtering expenses...")).toBeInTheDocument();
  });

  it("should display error state", () => {
    const errorMessage = "Failed to filter expenses";
    vi.mocked(useExpensesHooks.useExpenses).mockReturnValue({
      data: null,
      isLoading: false,
      isError: true,
      error: new Error(errorMessage),
    } as any);

    render(<FilteredExpenses />);
    expect(screen.getByText(/Error loading expenses/)).toBeInTheDocument();
    expect(screen.getByText(/Failed to filter expenses/)).toBeInTheDocument();
  });

  it("should display filtered expenses", () => {
    render(<FilteredExpenses />);

    expect(screen.getByText("Groceries")).toBeInTheDocument();
    expect(screen.getByText("Gas")).toBeInTheDocument();
  });

  it('should display "No expenses match the filters" when list is empty', () => {
    vi.mocked(useExpensesHooks.useExpenses).mockReturnValue({
      data: { data: [] },
      isLoading: false,
      isError: false,
      error: null,
    } as any);

    render(<FilteredExpenses />);
    expect(
      screen.getByText("No expenses match the filters")
    ).toBeInTheDocument();
  });

  it("should update start date filter", async () => {
    const user = userEvent.setup();
    render(<FilteredExpenses />);

    const startDateInput = screen.getByLabelText(
      /Start Date/i
    ) as HTMLInputElement;
    await user.type(startDateInput, "2024-01-01");

    await waitFor(() => {
      expect(startDateInput.value).toBe("2024-01-01");
    });
  });

  it("should update end date filter", async () => {
    const user = userEvent.setup();
    render(<FilteredExpenses />);

    const endDateInput = screen.getByLabelText(/End Date/i) as HTMLInputElement;
    await user.type(endDateInput, "2024-01-31");

    await waitFor(() => {
      expect(endDateInput.value).toBe("2024-01-31");
    });
  });

  it("should update category filter", async () => {
    const user = userEvent.setup();
    render(<FilteredExpenses />);

    const categoryInput = screen.getByLabelText(
      /Category/i
    ) as HTMLInputElement;
    await user.type(categoryInput, "Food");

    await waitFor(() => {
      expect(categoryInput.value).toBe("Food");
    });
  });

  it("should call useExpenses with filter parameters", async () => {
    const user = userEvent.setup();
    render(<FilteredExpenses />);

    const startDateInput = screen.getByLabelText(/Start Date/i);
    const endDateInput = screen.getByLabelText(/End Date/i);
    const categoryInput = screen.getByLabelText(/Category/i);

    await user.type(startDateInput, "2024-01-01");
    await user.type(endDateInput, "2024-01-31");
    await user.type(categoryInput, "Food");

    await waitFor(() => {
      expect(useExpensesHooks.useExpenses).toHaveBeenCalledWith(
        expect.objectContaining({
          startDate: expect.stringContaining("2024-01-01"),
          endDate: expect.stringContaining("2024-01-31"),
          category: expect.stringContaining("Food"),
        })
      );
    });
  });

  it("should display expense amounts", () => {
    render(<FilteredExpenses />);

    expect(screen.getByText("₹500.00")).toBeInTheDocument();
    expect(screen.getByText("₹200.00")).toBeInTheDocument();
  });

  it("should display expense dates", () => {
    render(<FilteredExpenses />);

    const dates = screen.getAllByText(/1\/(10|15)\/2024/);
    expect(dates.length).toBeGreaterThan(0);
  });

  it("should display category names", () => {
    render(<FilteredExpenses />);

    expect(screen.getByText("Food")).toBeInTheDocument();
    expect(screen.getByText("Transport")).toBeInTheDocument();
  });

  it("should handle empty category gracefully", () => {
    const expenseWithoutCategory: Expense[] = [
      {
        _id: "3",
        title: "Miscellaneous",
        amount: 100,
        category: "3",
        date: "2024-01-20",
      },
    ];

    vi.mocked(useExpensesHooks.useExpenses).mockReturnValue({
      data: { data: expenseWithoutCategory },
      isLoading: false,
      isError: false,
      error: null,
    } as any);

    render(<FilteredExpenses />);

    expect(screen.getByText("Miscellaneous")).toBeInTheDocument();
  });

  it("should have correct placeholder for category input", () => {
    render(<FilteredExpenses />);

    const categoryInput = screen.getByPlaceholderText("Filter by category");
    expect(categoryInput).toBeInTheDocument();
  });

  it("should initialize with empty filters", () => {
    render(<FilteredExpenses />);

    const startDateInput = screen.getByLabelText(
      /Start Date/i
    ) as HTMLInputElement;
    const endDateInput = screen.getByLabelText(/End Date/i) as HTMLInputElement;
    const categoryInput = screen.getByLabelText(
      /Category/i
    ) as HTMLInputElement;

    expect(startDateInput.value).toBe("");
    expect(endDateInput.value).toBe("");
    expect(categoryInput.value).toBe("");
  });
});
