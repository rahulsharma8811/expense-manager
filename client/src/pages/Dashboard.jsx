import { useCallback, useEffect, useState } from "react";
import {
  addExpense,
  deleteExpense,
  getExpenses,
  getSummary,
} from "../api/expenseApi";
import CategoryFilter from "../components/CategoryFilter";
import ExpenseForm from "../components/ExpenseForm";
import ExpenseList from "../components/ExpenseList";
import Summary from "../components/Summary";

function getErrorMessage(error) {
  return error.response
    ? error.response.data.message
    : "Cannot reach the server. Please check that the backend is running and try again.";
}

function Dashboard() {
  const [category, setCategory] = useState("");
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      const [nextExpenses, nextSummary] = await Promise.all([
        getExpenses(category),
        getSummary(),
      ]);
      setExpenses(nextExpenses);
      setSummary(nextSummary);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleAdd = async (data) => {
    try {
      setError("");
      await addExpense(data);
      setLoading(true);
      await loadDashboard();
    } catch (addError) {
      setError(getErrorMessage(addError));
      throw addError;
    }
  };

  const handleDelete = async (id) => {
    setError("");
    try {
      await deleteExpense(id);
      setLoading(true);
      await loadDashboard();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
    }
  };

  return (
    <main>
      <h1>Expense Manager</h1>
      <ExpenseForm onSubmit={handleAdd} />
      <Summary summary={summary} />
      <section aria-labelledby="expenses-heading">
        <h2 id="expenses-heading">Expenses</h2>
        <CategoryFilter
          value={category}
          onChange={(event) => {
            setError("");
            setLoading(true);
            setCategory(event.target.value);
          }}
        />
        {error && <p role="alert">{error}</p>}
        {loading ? (
          <p role="status">Loading expenses…</p>
        ) : (
          <ExpenseList expenses={expenses} onDelete={handleDelete} />
        )}
      </section>
    </main>
  );
}

export default Dashboard;
