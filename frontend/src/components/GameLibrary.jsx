import GameCard from './GameCard.jsx'

function GameLibrary({ games, loading, error }) {
  return (
    <section className="library-section" aria-labelledby="library-heading">
      <h2 id="library-heading">Game library</h2>
      {!loading && !error && games.length > 0 && (
        <p className="library-count">{games.length} games · Scroll to browse</p>
      )}
      {loading && <p>Loading games...</p>}
      {error && <p role="alert">Could not load the game library. Please refresh the page.</p>}
      {!loading && !error && games.length === 0 && <p>No games match that search.</p>}
      {!loading && !error && games.length > 0 && (
        <div className="library-scroll" tabIndex={0} role="region" aria-label="Scrollable game library">
          <ul className="game-list">
            {games.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

export default GameLibrary
