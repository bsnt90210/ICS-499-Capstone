import { describe, expect, it } from 'vitest'
import { filterGames, playModesOf } from './filterGames.js'

const games = [
  { id: 1, title: 'DARK SOULS III', categories: ['Single-player', 'PvP'] },
  { id: 2, title: 'Rocket League', categories: ['Multi-player', 'PvP'] },
  { id: 3, title: 'Stardew Valley', categories: ['Co-op', 'Single-player'] },
  { id: 4, title: 'Old Game' },
]
const ids = (list) => list.map((game) => game.id)

describe('playModesOf', () => {
  it('lists each play mode once, A to Z', () => {
    expect(playModesOf(games)).toEqual(['Co-op', 'Multi-player', 'PvP', 'Single-player'])
  })
})

describe('filterGames', () => {
  it('returns every game with no filters', () => {
    expect(ids(filterGames(games))).toEqual([1, 2, 3, 4])
  })
  it('keeps games with the selected play mode', () => {
    expect(ids(filterGames(games, { category: 'PvP' }))).toEqual([1, 2])
  })
  it('matches titles in any letter case, ignoring outer spaces', () => {
    expect(ids(filterGames(games, { title: '  souls ' }))).toEqual([1])
  })
  it('applies play mode and title together', () => {
    expect(ids(filterGames(games, { category: 'PvP', title: 'rocket' }))).toEqual([2])
  })
  it('returns an empty list when nothing matches', () => {
    expect(filterGames(games, { category: 'Co-op', title: 'rocket' })).toEqual([])
  })
})
