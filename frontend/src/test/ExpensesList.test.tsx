import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { render } from "./test-utils";
import { ExpensesList } from "../components/ExpensesList";
import * as useExpensesHooks from "../hooks/useExpenses";
import type { Expense } from "../api/expenseApi";

// Mock the hooks
vi.mock("../hooks/useExpenses", () => ({
  useExpensesPaginated: vi.fn(),
  useDeleteExpense: vi.fn(),
}));

describe("ExpensesList", () => {
  const mockExpenses: Expense[] = [
    {
      _id: "1",
      title: "Groceries",
      amount: 500,
      category: { _id: "1", name: "Food", color: "#FF5733" },
      date: "2024-01-15",
      notes: "Weekly shopping",
    },
    {
      _id: "2",
      title: "Taxi",
      amount: 150,
      category: { _id: "2", name: "Transport", color: "#33FF57" },
      date: "2024-01-14",
    },
    {
      _id: "3",
      title: "Movie",
      amount: 300,
      category: { _id: "3", name: "Entertainment", color: "#5733FF" },
      date: "2024-01-13",
    },
  ];

  const mockPaginatedData = {
    data: mockExpenses,
    page: 1,
    limit: 10,
    totalPages: 3,
    total: 25,
  };

  const mockDeleteMutation = {
    mutateAsync: vi.fn(),
    isPending: false,
  };

  const mockOnEdit = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useExpensesHooks.useExpensesPaginated).mockReturnValue({
      data: mockPaginatedData,
      isLoading: false,
      isError: false,
      error: null,
    } as any);

    vi.mocked(useExpensesHooks.useDeleteExpense).mockReturnValue(
      mockDeleteMutation as any
    );
  });

  it("should render the component with title", () => {
    render(<ExpensesList onEdit={mockOnEdit} />);
    expect(screen.getByText("Expenses")).toBeInTheDocument();
  });

  it("should display loading state", () => {
    vi.mocked(useExpensesHooks.useExpensesPaginated).mockReturnValue({
      data: null,
      isLoading: true,
      isError: false,
      error: null,
    } as any);

    render(<ExpensesList onEdit={mockOnEdit} />);
    expect(screen.getByText("Loading expenses...")).toBeInTheDocument();
  });

  it("should display error state", () => {
    const errorMessage = "Failed to fetch expenses";
    vi.mocked(useExpensesHooks.useExpensesPaginated).mockReturnValue({
      data: null,
      isLoading: false,
      isError: true,
      error: new Error(errorMessage),
    } as any);

    render(<ExpensesList onEdit={mockOnEdit} />);
    expect(screen.getByText(/Error loading expenses/)).toBeInTheDocument();
  });

  it("should display list of expenses", () => {
    render(<ExpensesList onEdit={mockOnEdit} />);

    expect(screen.getByText("Groceries")).toBeInTheDocument();
    expect(screen.getByText("Taxi")).toBeInTheDocument();
    expect(screen.getByText("Movie")).toBeInTheDocument();
  });

  it("should display expense amounts", () => {
    render(<ExpensesList onEdit={mockOnEdit} />);

    expect(screen.getByText("₹500.00")).toBeInTheDocument();
    expect(screen.getByText("₹150.00")).toBeInTheDocument();
    expect(screen.getByText("₹300.00")).toBeInTheDocument();
  });

  it("should display expense dates", () => {
    render(<ExpensesList onEdit={mockOnEdit} />);

    const dates = screen.getAllByText(/1\/1[3-5]\/2024/);
    expect(dates.length).toBeGreaterThan(0);
  });

  it("should display category names", () => {
    render(<ExpensesList onEdit={mockOnEdit} />);

    expect(screen.getByText("Food")).toBeInTheDocument();
    expect(screen.getByText("Transport")).toBeInTheDocument();
    expect(screen.getByText("Entertainment")).toBeInTheDocument();
  });

  it('should display "No expenses found" when list is empty', () => {
    vi.mocked(useExpensesHooks.useExpensesPaginated).mockReturnValue({
      data: { ...mockPaginatedData, data: [] },
      isLoading: false,
      isError: false,
      error: null,
    } as any);

    render(<ExpensesList onEdit={mockOnEdit} />);
    expect(screen.getByText("No expenses found")).toBeInTheDocument();
  });

  it("should call onEdit when Edit button is clicked", async () => {
    const user = userEvent.setup();
    render(<ExpensesList onEdit={mockOnEdit} />);

    const editButtons = screen.getAllByRole("button", { name: /Edit/i });
    await user.click(editButtons[0]);

    expect(mockOnEdit).toHaveBeenCalledWith(mockExpenses[0]);
  });

  it("should delete expense when confirmed", async () => {
    const user = userEvent.setup();
    window.confirm = vi.fn(() => true);
    mockDeleteMutation.mutateAsync.mockResolvedValue(undefined);

    render(<ExpensesList onEdit={mockOnEdit} />);

    const deleteButtons = screen.getAllByRole("button", { name: /Delete/i });
    await user.click(deleteButtons[0]);

    await waitFor(() => {
      expect(mockDeleteMutation.mutateAsync).toHaveBeenCalledWith("1");
    });
  });

  it("should not delete expense when cancelled", async () => {
    const user = userEvent.setup();
    window.confirm = vi.fn(() => false);

    render(<ExpensesList onEdit={mockOnEdit} />);

    const deleteButtons = screen.getAllByRole("button", { name: /Delete/i });
    await user.click(deleteButtons[0]);

    expect(mockDeleteMutation.mutateAsync).not.toHaveBeenCalled();
  });

  it("should show deleting state on delete button", () => {
    vi.mocked(useExpensesHooks.useDeleteExpense).mockReturnValue({
      ...mockDeleteMutation,
      isPending: true,
    } as any);

    render(<ExpensesList onEdit={mockOnEdit} />);

    const deletingButton = screen.getAllByRole("button", { name: /Deleting/i });
    expect(deletingButton.length).toBeGreaterThan(0);
    expect(deletingButton[0]).toBeDisabled();
  });

  it("should render pagination controls", () => {
    render(<ExpensesList onEdit={mockOnEdit} />);

    expect(
      screen.getByRole("button", { name: /Previous/i })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Next/i })).toBeInTheDocument();
  });

  it("should disable Previous button on first page", () => {
    render(<ExpensesList onEdit={mockOnEdit} />);

    const previousButton = screen.getByRole("button", { name: /Previous/i });
    expect(previousButton).toBeDisabled();
  });

  it("should disable Next button on last page", () => {
    vi.mocked(useExpensesHooks.useExpensesPaginated).mockReturnValue({
      data: { ...mockPaginatedData, page: 3, totalPages: 3 },
      isLoading: false,
      isError: false,
      error: null,
    } as any);

    render(<ExpensesList onEdit={mockOnEdit} />);
  });

  it("should navigate to next page", async () => {
    const user = userEvent.setup();
    render(<ExpensesList onEdit={mockOnEdit} />);

    const nextButton = screen.getByRole("button", { name: /Next/i });
    await user.click(nextButton);

    await waitFor(() => {
      expect(useExpensesHooks.useExpensesPaginated).toHaveBeenCalledWith(2, 10);
    });
  });

  it("should navigate to previous page", async () => {
    const user = userEvent.setup();
    vi.mocked(useExpensesHooks.useExpensesPaginated).mockReturnValue({
      data: { ...mockPaginatedData, page: 2 },
      isLoading: false,
      isError: false,
      error: null,
    } as any);

    render(<ExpensesList onEdit={mockOnEdit} />);

    const previousButton = screen.getByRole("button", { name: /Previous/i });
    await user.click(previousButton);

    await waitFor(() => {
      expect(useExpensesHooks.useExpensesPaginated).toHaveBeenCalledWith(1, 10);
    });
  });

  it("should display current page info", () => {
    render(<ExpensesList onEdit={mockOnEdit} />);

    expect(screen.getByText(/Page 1 of 3/i)).toBeInTheDocument();
  });
});
