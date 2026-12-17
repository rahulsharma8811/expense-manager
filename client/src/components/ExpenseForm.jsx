import { useState } from "react";

const categories = [
  "Food",
  "Transport",
  "Bills",
  "Shopping",
  "Health",
  "Other",
];

const createInitialFormData = () => {
  const today = new Date();
  const date = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  return {
    title: "",
    amount: "",
    category: "",
    date,
    note: "",
  };
};

function ExpenseForm({ onSubmit }) {
  const [formData, setFormData] = useState(createInitialFormData);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((currentData) => ({ ...currentData, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {};
    if (!formData.title.trim()) {
      nextErrors.title = "Title is required.";
    }

    const amount = Number(formData.amount);
    if (!formData.amount || !Number.isFinite(amount) || amount <= 0) {
      nextErrors.amount = "Amount must be greater than 0.";
    }

    if (!formData.category) {
      nextErrors.category = "Category is required.";
    }

    setErrors(nextErrors);
    setSubmitError("");
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    try {
      await onSubmit({
        ...formData,
        title: formData.title.trim(),
        amount,
        date: formData.date || undefined,
      });
      setFormData(createInitialFormData());
      setErrors({});
    } catch (error) {
      setSubmitError(
        error.response
          ? error.response.data.message
          : "Cannot reach the server. Please check that the backend is running and try again."
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div>
        <label htmlFor="expense-title">Title</label>
        <input
          id="expense-title"
          name="title"
          type="text"
          value={formData.title}
          onChange={handleChange}
          required
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? "expense-title-error" : undefined}
        />
        {errors.title && (
          <p id="expense-title-error" role="alert">
            {errors.title}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="expense-amount">Amount</label>
        <input
          id="expense-amount"
          name="amount"
          type="number"
          min="0"
          step="any"
          value={formData.amount}
          onChange={handleChange}
          required
          aria-invalid={Boolean(errors.amount)}
          aria-describedby={errors.amount ? "expense-amount-error" : undefined}
        />
        {errors.amount && (
          <p id="expense-amount-error" role="alert">
            {errors.amount}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="expense-category">Category</label>
        <select
          id="expense-category"
          name="category"
          value={formData.category}
          onChange={handleChange}
          required
          aria-invalid={Boolean(errors.category)}
          aria-describedby={
            errors.category ? "expense-category-error" : undefined
          }
        >
          <option value="">Select a category</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        {errors.category && (
          <p id="expense-category-error" role="alert">
            {errors.category}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="expense-date">Date</label>
        <input
          id="expense-date"
          name="date"
          type="date"
          value={formData.date}
          onChange={handleChange}
        />
      </div>

      <div>
        <label htmlFor="expense-note">Note</label>
        <textarea
          id="expense-note"
          name="note"
          value={formData.note}
          onChange={handleChange}
        />
      </div>

      {submitError && <p role="alert">{submitError}</p>}
      <button type="submit">Add expense</button>
    </form>
  );
}

export default ExpenseForm;
