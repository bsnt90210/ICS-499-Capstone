function TitleSearch({ title, onTitleChange }) {
  return (
    <section aria-labelledby="title-search-heading">
      <h2 id="title-search-heading">Search by title</h2>
      <label htmlFor="game-title">Game title</label>
      <input
        id="game-title"
        type="search"
        value={title}
        onChange={(event) => onTitleChange(event.target.value)}
        placeholder="Search your library"
      />
    </section>
  )
}

export default TitleSearch
