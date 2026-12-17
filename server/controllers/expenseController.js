const mongoose = require("mongoose");
const { validationResult } = require("express-validator");
const Expense = require("../models/Expense");

const isValidExpenseId = (id) => mongoose.isObjectIdOrHexString(id);

const invalidIdResponse = (res) =>
  res.status(400).json({ message: "Invalid expense id" });

const notFoundResponse = (res) =>
  res.status(404).json({ message: "Expense not found" });

const createExpense = async (req, res, next) => {
  try {
    const expense = await Expense.create(req.body);
    res.status(201).json(expense);
  } catch (error) {
    next(error);
  }
};

const getExpenses = async (req, res, next) => {
  try {
    const filter = req.query.category ? { category: req.query.category } : {};
    const expenses = await Expense.find(filter).sort({
      date: -1,
      createdAt: -1,
    });
    res.json(expenses);
  } catch (error) {
    next(error);
  }
};

const getExpenseSummary = async (req, res, next) => {
  try {
    const summary = await Expense.aggregate([
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
    ]);
    res.json(summary);
  } catch (error) {
    next(error);
  }
};

const updateExpense = async (req, res, next) => {
  try {
    if (!isValidExpenseId(req.params.id)) {
      return invalidIdResponse(res);
    }

    const validationErrors = validationResult(req);
    if (!validationErrors.isEmpty()) {
      return res.status(400).json({ errors: validationErrors.array() });
    }

    const updates = {};
    for (const field of ["title", "amount", "category", "date", "note"]) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No valid expense fields provided" });
    }

    const expense = await Expense.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!expense) {
      return notFoundResponse(res);
    }

    res.json(expense);
  } catch (error) {
    next(error);
  }
};

const deleteExpense = async (req, res, next) => {
  try {
    if (!isValidExpenseId(req.params.id)) {
      return invalidIdResponse(res);
    }

    const expense = await Expense.findByIdAndDelete(req.params.id);
    if (!expense) {
      return notFoundResponse(res);
    }

    res.json({ message: "Expense deleted successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createExpense,
  getExpenses,
  getExpenseSummary,
  updateExpense,
  deleteExpense,
};
