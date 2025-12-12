import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { render } from "./test-utils";
import { CategoryManager } from "../components/CategoryManager";
import * as useExpensesHooks from "../hooks/useExpenses";

// Mock the hooks
vi.mock("../hooks/useExpenses", () => ({
  useCategories: vi.fn(),
  useCreateCategory: vi.fn(),
  useDeleteCategory: vi.fn(),
}));

describe("CategoryManager", () => {
  const mockCategories = [
    {
      _id: "1",
      name: "Food",
      color: "#FF5733",
    },
    {
      _id: "2",
      name: "Transport",
      color: "#33FF57",
    },
  ];

  const mockCreateMutation = {
    mutateAsync: vi.fn(),
    isPending: false,
  };

  const mockDeleteMutation = {
    mutateAsync: vi.fn(),
    isPending: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();

    // Default mock implementations
    vi.mocked(useExpensesHooks.useCategories).mockReturnValue({
      data: mockCategories,
      isLoading: false,
      isError: false,
      error: null,
    } as any);

    vi.mocked(useExpensesHooks.useCreateCategory).mockReturnValue(
      mockCreateMutation as any
    );

    vi.mocked(useExpensesHooks.useDeleteCategory).mockReturnValue(
      mockDeleteMutation as any
    );
  });

  it("should render the component with title", () => {
    render(<CategoryManager />);
    expect(screen.getByText("Manage Categories")).toBeInTheDocument();
  });

  it("should display loading state", () => {
    vi.mocked(useExpensesHooks.useCategories).mockReturnValue({
      data: [],
      isLoading: true,
      isError: false,
      error: null,
    } as any);

    render(<CategoryManager />);
    expect(screen.getByText("Loading categories...")).toBeInTheDocument();
  });

  it("should display error state", () => {
    const errorMessage = "Failed to fetch categories";
    vi.mocked(useExpensesHooks.useCategories).mockReturnValue({
      data: [],
      isLoading: false,
      isError: true,
      error: new Error(errorMessage),
    } as any);

    render(<CategoryManager />);
    expect(screen.getByText(/Error loading categories/)).toBeInTheDocument();
    expect(screen.getByText(/Failed to fetch categories/)).toBeInTheDocument();
  });

  it("should display list of categories", () => {
    render(<CategoryManager />);

    expect(screen.getByText("Food")).toBeInTheDocument();
    expect(screen.getByText("Transport")).toBeInTheDocument();
  });

  it('should display "No categories yet" when list is empty', () => {
    vi.mocked(useExpensesHooks.useCategories).mockReturnValue({
      data: [],
      isLoading: false,
      isError: false,
      error: null,
    } as any);

    render(<CategoryManager />);
    expect(screen.getByText("No categories yet")).toBeInTheDocument();
  });

  it("should allow user to add a new category", async () => {
    const user = userEvent.setup();
    mockCreateMutation.mutateAsync.mockResolvedValue({
      _id: "3",
      name: "Entertainment",
      color: "#5733FF",
    });

    render(<CategoryManager />);

    const input = screen.getByPlaceholderText("New category name");
    const addButton = screen.getByRole("button", { name: /Add/i });

    await user.type(input, "Entertainment");
    await user.click(addButton);

    await waitFor(() => {
      expect(mockCreateMutation.mutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Entertainment",
          color: expect.stringMatching(/^#[0-9a-f]{6}$/i),
        })
      );
    });
  });

  it("should not submit empty category name", async () => {
    const user = userEvent.setup();
    render(<CategoryManager />);

    const addButton = screen.getByRole("button", { name: /Add/i });
    expect(addButton).toBeDisabled();

    const input = screen.getByPlaceholderText("New category name");
    await user.type(input, "   ");

    expect(addButton).toBeDisabled();
    expect(mockCreateMutation.mutateAsync).not.toHaveBeenCalled();
  });

  it("should clear input after successful category creation", async () => {
    const user = userEvent.setup();
    mockCreateMutation.mutateAsync.mockResolvedValue({
      _id: "3",
      name: "Entertainment",
      color: "#5733FF",
    });

    render(<CategoryManager />);

    const input = screen.getByPlaceholderText(
      "New category name"
    ) as HTMLInputElement;
    const addButton = screen.getByRole("button", { name: /Add/i });

    await user.type(input, "Entertainment");
    await user.click(addButton);

    await waitFor(() => {
      expect(input.value).toBe("");
    });
  });

  it('should show "Adding..." when creating category', () => {
    vi.mocked(useExpensesHooks.useCreateCategory).mockReturnValue({
      ...mockCreateMutation,
      isPending: true,
    } as any);

    render(<CategoryManager />);
    expect(screen.getByText("Adding...")).toBeInTheDocument();
  });

  it("should delete category when confirmed", async () => {
    const user = userEvent.setup();
    window.confirm = vi.fn(() => true);
    mockDeleteMutation.mutateAsync.mockResolvedValue(undefined);

    render(<CategoryManager />);

    const deleteButtons = screen.getAllByRole("button", { name: /Delete/i });
    await user.click(deleteButtons[0]);

    await waitFor(() => {
      expect(mockDeleteMutation.mutateAsync).toHaveBeenCalledWith("1");
    });
  });

  it("should not delete category when cancelled", async () => {
    const user = userEvent.setup();
    window.confirm = vi.fn(() => false);

    render(<CategoryManager />);

    const deleteButtons = screen.getAllByRole("button", { name: /Delete/i });
    await user.click(deleteButtons[0]);

    expect(mockDeleteMutation.mutateAsync).not.toHaveBeenCalled();
  });

  it("should display color indicators for categories", () => {
    render(<CategoryManager />);

    const colorElements = document.querySelectorAll(
      '[style*="background-color"]'
    );
    expect(colorElements.length).toBeGreaterThan(0);
  });
});
