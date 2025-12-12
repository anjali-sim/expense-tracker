import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { render } from "./test-utils";
import { ExpenseForm } from "../components/ExpenseForm";
import * as useExpensesHooks from "../hooks/useExpenses";
import type { Expense } from "../api/expenseApi";

// Mock the hooks
vi.mock("../hooks/useExpenses", () => ({
  useCategories: vi.fn(),
  useCreateExpense: vi.fn(),
  useUpdateExpense: vi.fn(),
}));

describe("ExpenseForm", () => {
  const mockCategories = [
    { _id: "1", name: "Food", color: "#FF5733" },
    { _id: "2", name: "Transport", color: "#33FF57" },
    { _id: "3", name: "Entertainment", color: "#5733FF" },
  ];

  const mockExpense: Expense = {
    _id: "123",
    title: "Lunch",
    amount: 250,
    category: "1",
    date: "2024-01-15",
    notes: "Pizza",
  };

  const mockCreateMutation = {
    mutateAsync: vi.fn(),
    isPending: false,
  };

  const mockUpdateMutation = {
    mutateAsync: vi.fn(),
    isPending: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useExpensesHooks.useCategories).mockReturnValue({
      data: mockCategories,
      isLoading: false,
      isError: false,
      error: null,
    } as any);

    vi.mocked(useExpensesHooks.useCreateExpense).mockReturnValue(
      mockCreateMutation as any
    );

    vi.mocked(useExpensesHooks.useUpdateExpense).mockReturnValue(
      mockUpdateMutation as any
    );
  });

  it('should render form with "Add Expense" title for new expense', () => {
    render(<ExpenseForm />);
    expect(screen.getByText("Add Expense")).toBeInTheDocument();
  });

  it('should render form with "Edit Expense" title for existing expense', () => {
    render(<ExpenseForm expense={mockExpense} />);
    expect(screen.getByText("Edit Expense")).toBeInTheDocument();
  });

  it("should populate form fields when editing an expense", () => {
    render(<ExpenseForm expense={mockExpense} />);

    const titleInput = screen.getByLabelText(/Title/i) as HTMLInputElement;
    const amountInput = screen.getByLabelText(/Amount/i) as HTMLInputElement;
    const notesInput = screen.getByLabelText(/Notes/i) as HTMLTextAreaElement;

    expect(titleInput.value).toBe("Lunch");
    expect(amountInput.value).toBe("250");
    expect(notesInput.value).toBe("Pizza");
  });

  it("should render all form fields", () => {
    render(<ExpenseForm />);

    expect(screen.getByLabelText(/Title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Amount/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Category/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Notes/i)).toBeInTheDocument();
  });

  it("should display category options", () => {
    render(<ExpenseForm />);

    const categorySelect = screen.getByLabelText(/Category/i);
    expect(categorySelect).toBeInTheDocument();

    const options = screen.getAllByRole("option");
    expect(options.length).toBeGreaterThanOrEqual(mockCategories.length);
  });

  it("should create new expense on form submit", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    mockCreateMutation.mutateAsync.mockResolvedValue({
      _id: "456",
      title: "Dinner",
      amount: 500,
      category: "1",
      date: "2024-01-15",
    });

    render(<ExpenseForm onClose={onClose} />);

    const titleInput = screen.getByLabelText(/Title/i);
    const amountInput = screen.getByLabelText(/Amount/i);
    const categorySelect = screen.getByLabelText(/Category/i);
    const submitButton = screen.getByRole("button", { name: /Save/i });

    await user.type(titleInput, "Dinner");
    await user.type(amountInput, "500");
    await user.selectOptions(categorySelect, "1");
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockCreateMutation.mutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Dinner",
          amount: 500,
          category: "1",
        })
      );
    });

    expect(onClose).toHaveBeenCalled();
  });

  it("should update existing expense on form submit", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    mockUpdateMutation.mutateAsync.mockResolvedValue(mockExpense);

    render(<ExpenseForm expense={mockExpense} onClose={onClose} />);

    const titleInput = screen.getByLabelText(/Title/i);
    const submitButton = screen.getByRole("button", {
      name: /Save/i,
    });

    await user.clear(titleInput);
    await user.type(titleInput, "Updated Lunch");
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockUpdateMutation.mutateAsync).toHaveBeenCalledWith({
        id: "123",
        expense: expect.objectContaining({
          title: "Updated Lunch",
        }),
      });
    });

    expect(onClose).toHaveBeenCalled();
  });

  it("should show loading state when categories are loading", () => {
    vi.mocked(useExpensesHooks.useCategories).mockReturnValue({
      data: [],
      isLoading: true,
      isError: false,
      error: null,
    } as any);

    render(<ExpenseForm />);
    const categorySelect = screen.getByLabelText(/Category/i);
    expect(categorySelect).toBeInTheDocument();
  });

  it("should handle form input changes", async () => {
    const user = userEvent.setup();
    render(<ExpenseForm />);

    const titleInput = screen.getByLabelText(/Title/i) as HTMLInputElement;
    const amountInput = screen.getByLabelText(/Amount/i) as HTMLInputElement;
    const notesInput = screen.getByLabelText(/Notes/i) as HTMLTextAreaElement;

    await user.type(titleInput, "Test Expense");
    await user.type(amountInput, "123.45");
    await user.type(notesInput, "Test notes");

    expect(titleInput.value).toBe("Test Expense");
    expect(amountInput.value).toBe("123.45");
    expect(notesInput.value).toBe("Test notes");
  });

  it("should show loading state during submission", () => {
    vi.mocked(useExpensesHooks.useCreateExpense).mockReturnValue({
      ...mockCreateMutation,
      isPending: true,
    } as any);

    render(<ExpenseForm />);

    const submitButton = screen.getByRole("button", { name: /Saving/i });
    expect(submitButton).toBeDisabled();
  });

  it("should set default date to today for new expenses", () => {
    render(<ExpenseForm />);

    const dateInput = screen.getByLabelText(/Date/i) as HTMLInputElement;
    const today = new Date().toISOString().split("T")[0];
    expect(dateInput.value).toBe(today);
  });
});
