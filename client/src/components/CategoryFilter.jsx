const categories = [
  "Food",
  "Transport",
  "Bills",
  "Shopping",
  "Health",
  "Other",
];

function CategoryFilter({ value, onChange }) {
  return (
    <label htmlFor="expense-category-filter">
      Category
      <select id="expense-category-filter" value={value} onChange={onChange}>
        <option value="">All</option>
        {categories.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>
    </label>
  );
}

export default CategoryFilter;
