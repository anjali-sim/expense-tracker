# 💰 Expense Tracker + React Query

A production-ready expense tracking application demonstrating React Query (TanStack Query) patterns and best practices.

## 🚀 Quick Start

### 1. Install Dependencies

```bash
# Frontend
cd frontend
npm install

# Backend (in another terminal)
cd backend
npm install
```

### 2. Setup MongoDB

Create `backend/.env`:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/expense-tracker
PORT=4000
NODE_ENV=development
```

### 3. Start Servers

**Terminal 1 - Backend:**

```bash
cd backend
npm start
# Runs on http://localhost:4000
```

**Terminal 2 - Frontend:**

```bash
cd frontend
npm run dev
# Runs on http://localhost:5173
```

### 4. Open App

Visit **http://localhost:5173** 🎉

---

## 🌐 Live Demo

Visit the live application: **[Expense Tracker Live Demo](https://expense-tracker-gamma-six-29.vercel.app/)**

---

## 📁 Project Structure

```
TanStack-query-practical/
├── backend/
│   ├── server.js              # REST API
│   ├── models/                # Expense, Category schemas
│   ├── lib/db.js              # MongoDB connection
│   └── package.json
│
└── frontend/
    └── src/
        ├── App.tsx            # Main app
        ├── api/               # Axios client & API functions
        ├── hooks/             # React Query hooks
        ├── components/        # React components
        ├── config/            # QueryClient setup
        └── context/           # UI state
```

---

## ✨ Key Features

- **Pagination** - Browse expenses by page with customizable page sizes
- **Infinite Scroll** - Auto-load more expenses as you scroll down
- **Dashboard** - Real-time statistics with parallel queries and interactive charts
- **Optimistic Updates** - Changes appear instantly while syncing with backend
- **Category Management** - Full CRUD operations for expense categories
- **Filtering** - Advanced filtering by date range and category
- **Responsive Design** - Mobile-friendly UI with Tailwind CSS
- **Type-Safe** - Full TypeScript support throughout the application

---

## 💾 API Endpoints

**Categories:** `GET/POST /api/categories` | `PUT/DELETE /api/categories/:id`

**Expenses:** `GET/POST /api/expenses` | `PUT/DELETE /api/expenses/:id`

**Reports:** `GET /api/reports/monthly` | `GET /api/reports/totals`

---

## 🔧 Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Query
- **Backend:** Express, MongoDB
- **Tools:** Vitest, Axios
