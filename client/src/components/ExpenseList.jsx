const formatDate = (value) => {
  if (!value) {
    return "N/A";
  }

  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = new Date(dateOnly ? `${value}T00:00:00` : value);
  if (Number.isNaN(date.getTime())) {
    return "N/A";
  }

  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
};

const formatAmount = (value) =>
  Number(value).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

function ExpenseList({ expenses = [], onDelete }) {
  if (expenses.length === 0) {
    return <p>No expenses found</p>;
  }

  return (
    <ul>
      {expenses.map((expense) => (
        <li key={expense._id}>
          <article>
            <h3>{expense.title}</h3>
            <p>Amount: {formatAmount(expense.amount)}</p>
            <p>Category: {expense.category}</p>
            <p>
              Date:{" "}
              <time dateTime={expense.date || undefined}>
                {formatDate(expense.date)}
              </time>
            </p>
            <p>Note: {expense.note || "N/A"}</p>
            <button
              type="button"
              onClick={() => onDelete(expense._id)}
              aria-label={`Delete ${expense.title}`}
            >
              Delete
            </button>
          </article>
        </li>
      ))}
    </ul>
  );
}

export default ExpenseList;
