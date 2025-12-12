import React, { createContext, useContext, ReactNode } from "react";
import type { Expense } from "../api/expenseApi";

interface Filters {
  startDate: string | null;
  endDate: string | null;
  category: string | null;
  page: number;
  limit: number;
}

interface UIState {
  filters: Filters;
  setFilters: (filters: Filters) => void;
  selectedExpense: Expense | null;
  setSelectedExpense: (expense: Expense | null) => void;
  isFormOpen: boolean;
  setIsFormOpen: (isOpen: boolean) => void;
}

// Context for managing local UI state alongside server state
const UIStateContext = createContext<UIState | undefined>(undefined);

export const useUIState = (): UIState => {
  const context = useContext(UIStateContext);
  if (!context) {
    throw new Error("useUIState must be used within UIStateProvider");
  }
  return context;
};

interface UIStateProviderProps {
  children: ReactNode;
}

export const UIStateProvider: React.FC<UIStateProviderProps> = ({
  children,
}) => {
  const [filters, setFilters] = React.useState<Filters>({
    startDate: null,
    endDate: null,
    category: null,
    page: 1,
    limit: 10,
  });

  const [selectedExpense, setSelectedExpense] = React.useState<Expense | null>(
    null
  );
  const [isFormOpen, setIsFormOpen] = React.useState(false);

  const value: UIState = {
    filters,
    setFilters,
    selectedExpense,
    setSelectedExpense,
    isFormOpen,
    setIsFormOpen,
  };

  return (
    <UIStateContext.Provider value={value}>{children}</UIStateContext.Provider>
  );
};
