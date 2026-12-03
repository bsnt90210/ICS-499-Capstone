export function playModesOf(games) {
  return [...new Set(games.flatMap((game) => game.categories ?? []))].sort((a, b) => a.localeCompare(b))
}

export function filterGames(games, { category = '', title = '' } = {}) {
  const text = title.trim().toLowerCase()
  return games.filter((game) =>
    (!category || (game.categories ?? []).includes(category)) &&
    (!text || game.title.toLowerCase().includes(text)))
}
