const formatAmount = (value) =>
  Number(value).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

function Summary({ summary = [] }) {
  const overallTotal = summary.reduce(
    (total, item) => total + Number(item.total),
    0
  );

  return (
    <section aria-labelledby="expense-summary-heading">
      <h2 id="expense-summary-heading">Expense summary</h2>
      <p>Overall total: {formatAmount(overallTotal)}</p>
      <ul>
        {summary.map(({ _id, total }) => (
          <li key={_id}>
            {_id}: {formatAmount(total)}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Summary;
