const express = require("express");
const request = require("supertest");
const Expense = require("../models/Expense");
const expenseRoutes = require("../routes/expenseRoutes");

const app = express();
app.use(express.json());
app.use("/api/expenses", expenseRoutes);
app.use((error, req, res, next) => {
  res.status(500).json({ message: error.message });
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("expense routes", () => {
  test("creates an expense", async () => {
    const expense = { _id: "expense-id", title: "Lunch", amount: 12, category: "Food" };
    jest.spyOn(Expense, "create").mockResolvedValue(expense);

    const response = await request(app)
      .post("/api/expenses")
      .send({ title: "Lunch", amount: 12, category: "Food" });

    expect(response.status).toBe(201);
    expect(response.body).toEqual(expense);
    expect(Expense.create).toHaveBeenCalledWith({
      title: "Lunch",
      amount: 12,
      category: "Food",
    });
  });

  test("lists expenses newest first and filters by category", async () => {
    const expenses = [{ title: "Bus fare", category: "Transport" }];
    const sort = jest.fn().mockResolvedValue(expenses);
    jest.spyOn(Expense, "find").mockReturnValue({ sort });

    const response = await request(app).get("/api/expenses?category=Transport");

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expenses);
    expect(Expense.find).toHaveBeenCalledWith({ category: "Transport" });
    expect(sort).toHaveBeenCalledWith({ date: -1, createdAt: -1 });
  });

  test("returns category totals from the aggregation", async () => {
    const summary = [{ _id: "Food", total: 25 }];
    jest.spyOn(Expense, "aggregate").mockResolvedValue(summary);

    const response = await request(app).get("/api/expenses/summary");

    expect(response.status).toBe(200);
    expect(response.body).toEqual(summary);
    expect(Expense.aggregate).toHaveBeenCalledWith([
      { $group: { _id: "$category", total: { $sum: "$amount" } } },
      { $sort: { _id: 1 } },
    ]);
  });

  test("validates update fields and enables Mongoose validators", async () => {
    const expense = { _id: "507f1f77bcf86cd799439011", title: "Groceries" };
    const update = jest.spyOn(Expense, "findByIdAndUpdate").mockResolvedValue(expense);

    const response = await request(app)
      .put(`/api/expenses/${expense._id}`)
      .send({ amount: 14.5 });

    expect(response.status).toBe(200);
    expect(update).toHaveBeenCalledWith(
      expense._id,
      { amount: 14.5 },
      { new: true, runValidators: true }
    );
  });

  test("rejects invalid update values and invalid object ids", async () => {
    const update = jest.spyOn(Expense, "findByIdAndUpdate");

    const invalidAmount = await request(app)
      .put("/api/expenses/507f1f77bcf86cd799439011")
      .send({ amount: 0 });
    const invalidId = await request(app)
      .delete("/api/expenses/not-an-object-id");

    expect(invalidAmount.status).toBe(400);
    expect(invalidId.status).toBe(400);
    expect(update).not.toHaveBeenCalled();
  });

  test("returns 404 when an update or deletion does not find an expense", async () => {
    jest.spyOn(Expense, "findByIdAndUpdate").mockResolvedValue(null);
    jest.spyOn(Expense, "findByIdAndDelete").mockResolvedValue(null);
    const id = "507f1f77bcf86cd799439011";

    const update = await request(app).put(`/api/expenses/${id}`).send({ title: "Rent" });
    const deletion = await request(app).delete(`/api/expenses/${id}`);

    expect(update.status).toBe(404);
    expect(deletion.status).toBe(404);
  });
});
