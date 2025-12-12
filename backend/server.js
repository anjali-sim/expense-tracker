require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

const connectDB = require("./lib/db");
const Expense = require("./models/Expense");
const Category = require("./models/Category");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(bodyParser.json());

// Middleware to ensure DB connection
app.use(async (req, res, next) => {
  await connectDB();
  next();
});

// ==================== CATEGORY ROUTES ====================

// Get all categories
app.get("/api/categories", async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 });
    res.json(categories);
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to fetch categories", message: error.message });
  }
});

// Create category
app.post("/api/categories", async (req, res) => {
  try {
    const { name, color, icon } = req.body;
    if (!name) return res.status(400).json({ error: "Name is required" });

    const category = new Category({ name, color, icon });
    await category.save();
    res.status(201).json(category);
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to create category", message: error.message });
  }
});

// Update category
app.put("/api/categories/:id", async (req, res) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!category) return res.status(404).json({ error: "Category not found" });
    res.json(category);
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to update category", message: error.message });
  }
});

// Delete category
app.delete("/api/categories/:id", async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ error: "Category not found" });
    res.json({ message: "Category deleted", _id: category._id });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to delete category", message: error.message });
  }
});

// ==================== EXPENSE ROUTES ====================

// Get all expenses with pagination and filtering
app.get("/api/expenses", async (req, res) => {
  try {
    const { page = 1, limit = 10, startDate, endDate, category } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    let filter = {};
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    if (category) filter.category = category;

    const total = await Expense.countDocuments(filter);
    const expenses = await Expense.find(filter)
      .populate("category")
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      data: expenses,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      totalExpenses: total,
    });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to fetch expenses", message: error.message });
  }
});

// Get expense history for infinite scroll
app.get("/api/expenses/history", async (req, res) => {
  try {
    const { skip = 0, limit = 10 } = req.query;
    const skipNum = parseInt(skip);
    const limitNum = parseInt(limit);

    const total = await Expense.countDocuments();
    const expenses = await Expense.find()
      .populate("category")
      .sort({ date: -1, createdAt: -1 })
      .skip(skipNum)
      .limit(limitNum);

    res.json({
      data: expenses,
      hasMore: skipNum + limitNum < total,
      nextPage: skipNum + limitNum,
    });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to fetch history", message: error.message });
  }
});

// Get single expense
app.get("/api/expenses/:id", async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id).populate("category");
    if (!expense) return res.status(404).json({ error: "Expense not found" });
    res.json(expense);
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to fetch expense", message: error.message });
  }
});

// Create expense
app.post("/api/expenses", async (req, res) => {
  try {
    const { title, amount, category, date, notes } = req.body;
    if (!title || amount === undefined) {
      return res.status(400).json({ error: "Title and amount are required" });
    }

    const expense = new Expense({
      title,
      amount: parseFloat(amount),
      category: category && category !== "" ? category : undefined,
      date: date ? new Date(date) : new Date(),
      notes,
    });
    await expense.save();
    await expense.populate("category");
    res.status(201).json(expense);
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to create expense", message: error.message });
  }
});

// Update expense
app.put("/api/expenses/:id", async (req, res) => {
  try {
    const { title, amount, category, date, notes } = req.body;
    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (amount !== undefined) updateData.amount = parseFloat(amount);
    if (category !== undefined)
      updateData.category = category === "" ? undefined : category;
    if (date !== undefined) updateData.date = new Date(date);
    if (notes !== undefined) updateData.notes = notes;

    const expense = await Expense.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    }).populate("category");

    if (!expense) return res.status(404).json({ error: "Expense not found" });
    res.json(expense);
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to update expense", message: error.message });
  }
});

// Delete expense
app.delete("/api/expenses/:id", async (req, res) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);
    if (!expense) return res.status(404).json({ error: "Expense not found" });
    res.json({ message: "Expense deleted", _id: expense._id });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to delete expense", message: error.message });
  }
});

// ==================== REPORT ROUTES ====================

// Get daily expenses for a month
app.get("/api/reports/monthly", async (req, res) => {
  try {
    const { year, month } = req.query;
    if (!year || !month) {
      return res.status(400).json({ error: "Year and month are required" });
    }

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    const expenses = await Expense.find({
      date: { $gte: startDate, $lte: endDate },
    }).sort({ date: 1 });

    // Group by date
    const groupedByDate = {};
    expenses.forEach((exp) => {
      const dateKey = exp.date.toISOString().split("T")[0];
      if (!groupedByDate[dateKey]) {
        groupedByDate[dateKey] = { date: dateKey, total: 0 };
      }
      groupedByDate[dateKey].total += exp.amount;
    });

    const result = Object.values(groupedByDate).map((item) => ({
      ...item,
      date: new Date(item.date),
    }));

    res.json(result);
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to fetch report", message: error.message });
  }
});

// Get monthly totals
app.get("/api/reports/totals", async (req, res) => {
  try {
    const { year, month } = req.query;
    if (!year || !month) {
      return res.status(400).json({ error: "Year and month are required" });
    }

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    const expenses = await Expense.find({
      date: { $gte: startDate, $lte: endDate },
    });

    const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const categoryCount = new Set(
      expenses.map((exp) => exp.category?.toString())
    ).size;

    res.json({
      totalAmount,
      expenseCount: expenses.length,
      categoryCount,
      averageExpense: expenses.length > 0 ? totalAmount / expenses.length : 0,
    });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Failed to fetch totals", message: error.message });
  }
});

// Get category totals for a month
app.get("/api/reports/category-totals", async (req, res) => {
  try {
    const { year, month } = req.query;
    if (!year || !month) {
      return res.status(400).json({ error: "Year and month are required" });
    }

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    const expenses = await Expense.aggregate([
      {
        $match: {
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
        },
      },
      {
        $lookup: {
          from: "categories",
          localField: "_id",
          foreignField: "_id",
          as: "category",
        },
      },
      {
        $unwind: {
          path: "$category",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $sort: { total: -1 },
      },
    ]);

    res.json(expenses);
  } catch (error) {
    res.status(500).json({
      error: "Failed to fetch category totals",
      message: error.message,
    });
  }
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "Server is running" });
});

app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);
