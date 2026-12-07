function CategoryFilter({ categories, selectedCategory, onCategoryChange }) {
  return (
    <section aria-labelledby="play-mode-heading">
      <h2 id="play-mode-heading">Filter by play mode</h2>
      <label htmlFor="play-mode">Play mode</label>
      <select
        id="play-mode"
        value={selectedCategory}
        onChange={(event) => onCategoryChange(event.target.value)}
      >
        <option value="">All play modes</option>
        {categories.map((category) => <option key={category} value={category}>{category}</option>)}
      </select>
    </section>
  )
}

export default CategoryFilter
