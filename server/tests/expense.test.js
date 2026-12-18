jest.mock("../models/Expense", () => ({
  schema: {
    path: () => ({
      enumValues: ["Food", "Transport", "Bills", "Shopping", "Health", "Other"],
    }),
  },
  create: jest.fn(),
  find: jest.fn(),
  aggregate: jest.fn(),
}));

const request = require("supertest");
const Expense = require("../models/Expense");
const app = require("../app");

afterEach(() => {
  jest.clearAllMocks();
});

describe("expense API", () => {
  test("POST /api/expenses creates a valid expense", async () => {
    const expense = {
      _id: "507f1f77bcf86cd799439011",
      title: "Lunch",
      amount: 12.5,
      category: "Food",
    };
    Expense.create.mockResolvedValue(expense);

    const response = await request(app)
      .post("/api/expenses")
      .send({ title: "Lunch", amount: 12.5, category: "Food" });

    expect(response.status).toBe(201);
    expect(response.body).toEqual(expense);
    expect(Expense.create).toHaveBeenCalledWith({
      title: "Lunch",
      amount: 12.5,
      category: "Food",
    });
  });

  test.each([
    [{ title: "Lunch", amount: -1, category: "Food" }],
    [{ title: "Lunch", amount: 12, category: "Invalid" }],
    [{ amount: 12, category: "Food" }],
  ])("POST /api/expenses rejects invalid input: %o", async (payload) => {
    const validationError = new Error("Expense validation failed");
    validationError.name = "ValidationError";
    Expense.create.mockRejectedValue(validationError);

    const response = await request(app).post("/api/expenses").send(payload);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message: "Expense validation failed" });
  });

  test("GET /api/expenses returns an array", async () => {
    const expenses = [{ title: "Bus fare", amount: 4, category: "Transport" }];
    Expense.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue(expenses),
    });

    const response = await request(app).get("/api/expenses");

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expenses);
    expect(Array.isArray(response.body)).toBe(true);
  });

  test("GET /api/expenses/summary returns the aggregation result", async () => {
    Expense.aggregate.mockResolvedValue([{ _id: "Food", total: 12.5 }]);

    const response = await request(app).get("/api/expenses/summary");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([{ _id: "Food", total: 12.5 }]);
  });

  test("DELETE /api/expenses/abc rejects an invalid ObjectId", async () => {
    const response = await request(app).delete("/api/expenses/abc");

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message: "Invalid expense id" });
  });
});
