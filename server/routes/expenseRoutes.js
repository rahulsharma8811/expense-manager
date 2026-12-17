const express = require("express");
const { body } = require("express-validator");
const Expense = require("../models/Expense");
const {
  createExpense,
  getExpenses,
  getExpenseSummary,
  updateExpense,
  deleteExpense,
} = require("../controllers/expenseController");

const router = express.Router();
const categories = Expense.schema.path("category").enumValues;

router.post("/", createExpense);
router.get("/", getExpenses);
router.get("/summary", getExpenseSummary);
router.put(
  "/:id",
  [
    body("title")
      .optional()
      .isString()
      .withMessage("Title must be a string")
      .bail()
      .trim()
      .notEmpty()
      .withMessage("Title cannot be empty")
      .isLength({ max: 100 })
      .withMessage("Title must be at most 100 characters"),
    body("amount")
      .optional()
      .isFloat({ gt: 0 })
      .withMessage("Amount must be greater than zero")
      .toFloat(),
    body("category")
      .optional()
      .isIn(categories)
      .withMessage("Category is invalid"),
    body("date")
      .optional()
      .isISO8601()
      .withMessage("Date must be a valid date")
      .toDate(),
    body("note")
      .optional()
      .isString()
      .withMessage("Note must be a string")
      .isLength({ max: 300 })
      .withMessage("Note must be at most 300 characters"),
  ],
  updateExpense
);
router.delete("/:id", deleteExpense);

module.exports = router;
