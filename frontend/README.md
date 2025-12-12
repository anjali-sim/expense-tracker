# 💰 Expense Tracker - React Query Mastery Project

A comprehensive full-stack expense tracking application built with **React Query (TanStack Query)** demonstrating all advanced concepts and best practices.

## 🎯 Project Overview

This project showcases a real-world application implementing:

- ✅ Query lifecycle & caching strategies
- ✅ Client vs Server state management
- ✅ Pagination with optimized data fetching
- ✅ Infinite scroll for expense history
- ✅ Optimistic updates for mutations
- ✅ Parallel queries for dashboard reports
- ✅ Date-range filtering with dependent queries
- ✅ Background fetching & polling
- ✅ Query persistence for offline mode
- ✅ React Query DevTools integration
- ✅ Comprehensive testing patterns
- ✅ Error boundaries & retry strategies

## 📁 Project Structure

```
TanStack-query-practical/
├── backend/
│   ├── models/
│   │   ├── Expense.js
│   │   └── Category.js
│   ├── lib/
│   │   └── db.js
│   ├── server.js
│   ├── package.json
│   └── .env
│
└── frontend/
    ├── src/
    │   ├── api/
    │   │   ├── axiosInstance.js         # HTTP client
    │   │   ├── expenseApi.js            # API functions
    │   │   └── queryKeys.js             # Query key factory
    │   │
    │   ├── hooks/
    │   │   ├── useExpenses.js           # All React Query hooks
    │   │   └── useInView.js             # Intersection Observer
    │   │
    │   ├── components/
    │   │   ├── ExpenseForm.jsx          # Create/Edit form with mutations
    │   │   ├── ExpensesList.jsx         # Paginated list
    │   │   ├── InfiniteExpenseHistory.jsx # Infinite scroll
    │   │   ├── FilteredExpenses.jsx     # Date range filtering
    │   │   ├── Dashboard.jsx            # Parallel queries & charts
    │   │   └── CategoryManager.jsx      # Category CRUD
    │   │
    │   ├── config/
    │   │   └── queryClient.js           # Query client configuration
    │   │
    │   ├── docs/
    │   │   ├── ReactQueryConcepts.md    # Comprehensive guide
    │   │   └── BackendAPI.md            # API documentation
    │   │
    │   ├── test/
    │   │   └── testingGuide.js          # Testing patterns
    │   │
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    │
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── vitest.config.js
    └── README.md (this file)
```

## 🚀 Getting Started

### Prerequisites

- Node.js 16+
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Backend Setup

```bash
cd backend
npm install

# Create .env file
echo "MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/expense-tracker" > .env

# Start the server
npm start
# Server runs on http://localhost:4000
```

### Frontend Setup

```bash
cd frontend
npm install

# Start the development server
npm run dev
# App runs on http://localhost:5173
```

## 📚 React Query Concepts Covered

### 1. **Query Lifecycle & Caching**

```javascript
// Fresh vs Stale data with automatic garbage collection
useQuery({
  staleTime: 5 * 60 * 1000, // Fresh for 5 minutes
  gcTime: 10 * 60 * 1000, // Cache for 10 minutes
  networkMode: "always",
});
```

**See:** `src/hooks/useExpenses.js`

### 2. **Query Keys Strategy**

```javascript
// Factory pattern for consistent, maintainable keys
queryKeys.expenses.list(filters);
queryKeys.reports.monthly(year, month);
```

**See:** `src/api/queryKeys.js`

### 3. **Fetching Data**

- Basic fetching: `useExpenses()`
- With parameters: `useExpensesPaginated(page, limit)`
- On-demand: `useExpenseDetail(id)` with `enabled: !!id`

### 4. **Mutations with Optimistic Updates**

```javascript
useMutation({
  onMutate: async (newData) => {
    // Cancel refetches
    await queryClient.cancelQueries({ queryKey });
    // Snapshot old data
    const previous = queryClient.getQueryData(queryKey);
    // Update optimistically
    queryClient.setQueryData(queryKey, newData);
    return { previous };
  },
  onError: (err, data, context) => {
    // Rollback on error
    queryClient.setQueryData(queryKey, context.previous);
  },
  onSuccess: () => {
    // Refetch to ensure accuracy
    queryClient.invalidateQueries({ queryKey });
  },
});
```

**See:** `src/hooks/useExpenses.js` (useCreateExpense, useUpdateExpense, useDeleteExpense)

### 5. **Query Invalidation & Refetching**

```javascript
// Invalidate exact query
queryClient.invalidateQueries({ queryKey: ["expenses", page] });

// Invalidate all with 'expenses'
queryClient.invalidateQueries({ queryKey: ["expenses"] });
```

### 6. **Pagination**

```javascript
// Separate query key per page + keepPreviousData
useQuery({
  queryKey: ["expenses", page, limit],
  keepPreviousData: true, // Show old data while fetching new
});
```

**See:** `src/components/ExpensesList.jsx`

### 7. **Infinite Scroll**

```javascript
useInfiniteQuery({
  queryKey: ["expenses", "infinite"],
  queryFn: ({ pageParam }) => fetchExpenseHistory(pageParam),
  getNextPageParam: (lastPage) =>
    lastPage.hasMore ? lastPage.nextPage : undefined,
});
```

**See:** `src/components/InfiniteExpenseHistory.jsx`

### 8. **Parallel Queries**

```javascript
// Run 3 independent queries simultaneously
const monthlyReport = useMonthlyReport(year, month);
const totals = useMonthlyTotals(year, month);
const categoryTotals = useCategoryTotals(year, month);
```

**See:** `src/hooks/useExpenses.js` (useDashboardData)

### 9. **Dependent Queries**

```javascript
// Query B depends on Query A's result
const { data: expense } = useQuery({
  queryKey: ["expense", id],
  enabled: !!id, // Only fetch when id provided
});
```

### 10. **Date-Range Filtering**

```javascript
const { data } = useExpenses({
  startDate: "2024-01-01",
  endDate: "2024-12-31",
  category: "food",
});
```

**See:** `src/components/FilteredExpenses.jsx`

### 11. **Background Fetching**

```javascript
// Automatically refetches when:
// - Data becomes stale
// - Window regains focus
// - Connection is restored
useQuery({
  refetchOnWindowFocus: true,
  refetchOnReconnect: true,
  refetchInterval: 30000, // Poll every 30 seconds
});
```

### 12. **Error Handling & Retries**

```javascript
useQuery({
  retry: (failureCount, error) => {
    // Don't retry 4xx errors
    if (error.response?.status >= 400 && error.response?.status < 500) {
      return false;
    }
    return failureCount < 3;
  },
  retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
});
```

**See:** `src/config/queryClient.js`

### 13. **React Query DevTools**

```javascript
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

<ReactQueryDevtools initialIsOpen={false} />;
```

**Usage:** Open DevTools in the bottom right (in dev mode)

### 14. **Query Persistence for Offline**

```javascript
// To add persistence, install:
// npm install @tanstack/query-sync-storage-persister

import { persistQueryClient } from "@tanstack/react-query-persist-client";

persistQueryClient({
  queryClient,
  persister: createSyncStoragePersister({
    storage: window.localStorage,
  }),
});
```

## 🧪 Testing React Query

The project includes comprehensive testing patterns:

```bash
npm run test
```

**See:** `src/test/testingGuide.js` for patterns covering:

- Basic query testing
- Mutation testing with optimistic updates
- Query invalidation testing
- Pagination testing
- Infinite query testing
- Parallel query testing
- Cache manipulation in tests

## 🎨 Features Demonstration

### 📊 Dashboard Tab

- **Parallel Queries:** Fetches monthly report, totals, and category breakdown simultaneously
- **Charts:** Bar chart for daily expenses, pie chart for category distribution
- **Summary Cards:** Total, count, and category statistics
- **Month Selection:** Date picker to view different months

### 📝 Expenses Tab

- **Pagination:** Browse expenses 10 per page
- **Add/Edit/Delete:** Full CRUD with optimistic updates
- **Instant Feedback:** See changes immediately before server confirms
- **Error Rollback:** Automatic revert if operation fails

### 📜 History Tab

- **Infinite Scroll:** Load more items as you scroll
- **Intersection Observer:** Automatic trigger at bottom of list
- **Background Loading:** Seamless UX with loading indicator

### 🔍 Filtered Tab

- **Date Range Filtering:** Filter expenses by start and end date
- **Category Filtering:** Filter by category name
- **Real-time Updates:** Changes reflected immediately

### 🏷️ Categories Tab

- **CRUD Operations:** Create, read, update, delete categories
- **Color Coding:** Visual identification of categories
- **Query Invalidation:** Mutations automatically update expense lists

## 🔧 API Endpoints

All endpoints include complete error handling and validation.

### Categories

- `GET /api/categories` - List all
- `POST /api/categories` - Create
- `PUT /api/categories/:id` - Update
- `DELETE /api/categories/:id` - Delete

### Expenses

- `GET /api/expenses?page=1&limit=10` - Paginated list with optional filters
- `GET /api/expenses/history?skip=0&limit=10` - Infinite scroll history
- `GET /api/expenses/:id` - Get single expense
- `POST /api/expenses` - Create
- `PUT /api/expenses/:id` - Update
- `DELETE /api/expenses/:id` - Delete

### Reports

- `GET /api/reports/monthly?year=2024&month=12` - Daily totals for month
- `GET /api/reports/totals?year=2024&month=12` - Monthly summary
- `GET /api/reports/category-totals?year=2024&month=12` - By category

**See:** `src/docs/BackendAPI.md` for complete API documentation

## 📖 Learning Resources

### Core Documentation

- **React Query Concepts:** `src/docs/ReactQueryConcepts.md`
- **Backend API:** `src/docs/BackendAPI.md`
- **Testing Guide:** `src/test/testingGuide.js`

### Code Examples by Concept

1. **Query Lifecycle** → `src/config/queryClient.js`
2. **Query Keys** → `src/api/queryKeys.js`
3. **Data Fetching** → `src/api/expenseApi.js`
4. **Hooks & Queries** → `src/hooks/useExpenses.js`
5. **Mutations** → `src/components/ExpenseForm.jsx`
6. **Pagination** → `src/components/ExpensesList.jsx`
7. **Infinite Scroll** → `src/components/InfiniteExpenseHistory.jsx`
8. **Parallel Queries** → `src/components/Dashboard.jsx`
9. **Filtering** → `src/components/FilteredExpenses.jsx`

## 🛠️ Tech Stack

**Frontend:**

- React 18
- Vite (build tool)
- TanStack Query v5 (React Query)
- Tailwind CSS (styling)
- Recharts (data visualization)
- Axios (HTTP client)
- Date-fns (date utilities)

**Backend:**

- Express.js
- MongoDB + Mongoose
- CORS enabled
- Environment variables via dotenv

## 🚨 Common Patterns & Best Practices

### ✅ DO:

1. Use query key factory for consistency
2. Set appropriate staleTime and gcTime
3. Use optimistic updates for better UX
4. Invalidate related queries after mutations
5. Use enabled option for conditional queries
6. Implement error boundaries
7. Test queries with fresh QueryClient per test
8. Use React Query DevTools in development

### ❌ DON'T:

1. Create query keys as strings directly
2. Share QueryClient between tests
3. Forget to invalidate queries after mutations
4. Use staleTime = 0 (always refetch)
5. Create separate hooks for similar queries
6. Ignore network errors
7. Set impossible retry counts

## 🐛 Troubleshooting

### Queries not updating after mutation

```javascript
// Solution: Properly invalidate after mutation
onSuccess: () => {
  queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all });
};
```

### Infinite loop of refetches

```javascript
// Solution: Check staleTime and refetchInterval
// Don't set both too aggressively
```

### Memory leaks with infinite queries

```javascript
// Solution: Set appropriate gcTime
// Remove unused pages from cache
```

### Form data not reflecting optimistic update

```javascript
// Solution: Ensure optimistic update matches server format
// Include all necessary fields in update
```

## 📝 Scripts

```bash
# Development
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build

# Testing
npm run test         # Run tests with Vitest
npm run test:ui      # Run with UI

# Linting
npm run lint         # Check code quality
```

## 🎓 Learning Path

1. **Start:** Read `src/docs/ReactQueryConcepts.md` for foundational knowledge
2. **Explore:** Check components in order of complexity:
   - ExpenseForm.jsx (mutations)
   - ExpensesList.jsx (pagination)
   - Dashboard.jsx (parallel queries)
   - InfiniteExpenseHistory.jsx (infinite scroll)
3. **Practice:** Modify features and observe behavior with DevTools
4. **Test:** Implement tests using patterns in `testingGuide.js`
5. **Optimize:** Use DevTools to identify cache inefficiencies

## 🤝 Contributing

This is a learning project. Feel free to:

- Modify features
- Add new endpoints
- Implement persistence
- Add more visualizations
- Create custom hooks

## 📄 License

MIT - Feel free to use this project for learning purposes.

## 🙋 FAQ

**Q: Why separate query keys per page instead of a single 'expenses' key?**
A: It allows React Query to cache each page independently, preventing cache collision and enabling keepPreviousData to work.

**Q: Can I use React Query with Redux?**
A: Yes! Use React Query for server state and Redux/Zustand for complex client state.

**Q: How do I persist queries offline?**
A: Install `@tanstack/query-sync-storage-persister` and follow patterns in React Query docs.

**Q: What's the difference between refetchOnWindowFocus and refetchInterval?**
A: `refetchOnWindowFocus` = refetch when tab regains focus; `refetchInterval` = poll at regular intervals.

---

**Happy Learning! 🚀** For more advanced concepts, visit [React Query Docs](https://tanstack.com/query/latest)
