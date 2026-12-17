import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
});

export async function getExpenses(category) {
  const response = category
    ? await api.get("/expenses", { params: { category } })
    : await api.get("/expenses");
  return response.data;
}

export async function addExpense(data) {
  const response = await api.post("/expenses", data);
  return response.data;
}

export async function updateExpense(id, data) {
  const response = await api.put(`/expenses/${id}`, data);
  return response.data;
}

export async function deleteExpense(id) {
  const response = await api.delete(`/expenses/${id}`);
  return response.data;
}

export async function getSummary() {
  const response = await api.get("/expenses/summary");
  return response.data;
}
