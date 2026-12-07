// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import App from './App.jsx'
import { getGames, getGenres, getRecommendations, getRediscover } from './services/gameService.js'

vi.mock('./services/gameService.js', () => ({
  getGames: vi.fn(),
  getGenres: vi.fn(),
  getRecommendations: vi.fn(),
  getRediscover: vi.fn(),
}))

const hades = {
  id: 1, title: 'Hades', genres: ['Action', 'Indie', 'RPG'],
  categories: ['Single-player'], estimatedMinutes: 60,
  playtimeMinutes: 3210, lastPlayed: '2024-11-28',
}

async function openApp() {
  render(<App />)
  await screen.findByRole('heading', { name: 'Hades' })
  await waitFor(() => expect(screen.getByLabelText('Genre').disabled).toBe(false))
}

function minutes(value) {
  fireEvent.change(screen.getByLabelText('How many minutes do you have?'), { target: { value } })
}

function search() {
  fireEvent.click(screen.getByRole('button', { name: 'Find Games' }))
}

beforeEach(() => {
  vi.resetAllMocks()
  getGames.mockResolvedValue([hades])
  getGenres.mockResolvedValue(['Action', 'RPG', 'Strategy'])
  getRecommendations.mockResolvedValue([hades])
  getRediscover.mockResolvedValue([hades])
})

afterEach(cleanup)

describe('Iteration 3 player flow', () => {
  it.each(['', '3e1', '0x1e', '1.5', '0', '-5', '30.0', '+30', '030', ' 30', '9007199254740992'])(
    'rejects invalid minutes %j without requesting recommendations', async (value) => {
      await openApp()
      minutes(value)
      search()
      expect(screen.getByRole('alert').textContent).toContain('Enter a time greater than zero')
      expect(getRecommendations).not.toHaveBeenCalled()
    },
  )

  it('filters the library and searches with the selected genre, then restores All genres', async () => {
    await openApp()
    const dropdown = screen.getByLabelText('Genre')
    expect(within(dropdown).getAllByRole('option')[0].textContent).toBe('All genres')
    fireEvent.change(dropdown, { target: { value: 'RPG' } })
    await waitFor(() => expect(getGames).toHaveBeenLastCalledWith('RPG'))
    minutes('60')
    search()
    await screen.findByText('Games for 60 min · RPG')
    expect(getRecommendations).toHaveBeenLastCalledWith(60, 'RPG')
    fireEvent.change(dropdown, { target: { value: '' } })
    await waitFor(() => expect(getGames).toHaveBeenLastCalledWith(''))
    search()
    await screen.findByText('Games for 60 min · All genres')
    expect(getRecommendations).toHaveBeenLastCalledWith(60, '')
  })

  it('shows an empty result separately from a failed request', async () => {
    getRecommendations.mockResolvedValueOnce([]).mockRejectedValueOnce(new Error('Offline'))
    await openApp()
    minutes('20')
    search()
    await screen.findByText('No games in the library fit within that time.')
    search()
    await screen.findByRole('alert')
    expect(screen.getByRole('alert').textContent).toContain('Could not find recommendations')
    expect(screen.queryByText('No games in the library fit within that time.')).toBeNull()
  })

  it.each(['minutes', 'genre'])('clears completed results when %s changes', async (input) => {
    await openApp()
    minutes('60')
    search()
    await screen.findByText('Games for 60 min · All genres')
    if (input === 'minutes') minutes('30')
    else fireEvent.change(screen.getByLabelText('Genre'), { target: { value: 'RPG' } })
    const results = screen.getByRole('region', { name: 'Recommendations' })
    expect(within(results).queryByRole('list')).toBeNull()
    expect(screen.queryByText('Games for 60 min · All genres')).toBeNull()
  })

  it.each(['minutes', 'genre'])('ignores a pending response after %s changes', async (input) => {
    let resolveSearch
    getRecommendations.mockImplementationOnce(() => new Promise((resolve) => { resolveSearch = resolve }))
    await openApp()
    minutes('60')
    search()
    expect(screen.getByRole('button', { name: 'Find Games' }).disabled).toBe(true)
    if (input === 'minutes') minutes('30')
    else fireEvent.change(screen.getByLabelText('Genre'), { target: { value: 'RPG' } })
    resolveSearch([hades])
    await waitFor(() => expect(screen.getByRole('button', { name: 'Find Games' }).disabled).toBe(false))
    expect(within(screen.getByRole('region', { name: 'Recommendations' })).queryByRole('list')).toBeNull()
    expect(screen.queryByText(/Games for 60 min/)).toBeNull()
  })

  it('keeps time search available when genre loading fails', async () => {
    getGenres.mockRejectedValueOnce(new Error('Offline'))
    render(<App />)
    await screen.findByText('Genres unavailable. Showing all genres.')
    expect(screen.getByLabelText('Genre').disabled).toBe(true)
    minutes('60')
    search()
    await screen.findByText('Games for 60 min · All genres')
    expect(getRecommendations).toHaveBeenLastCalledWith(60, '')
  })
})

const rocketLeague = {
  ...hades, id: 5, title: 'Rocket League', genres: ['Sports'],
  categories: ['Multi-player', 'PvP'], estimatedMinutes: 30,
}
const stardewValley = {
  ...hades, id: 2, title: 'Stardew Valley', genres: ['RPG'],
  categories: ['Co-op', 'Single-player'],
}

function library() {
  return within(screen.getByRole('region', { name: 'Game library' }))
}

function playMode(value) {
  fireEvent.change(screen.getByLabelText('Play mode'), { target: { value } })
}

function titleSearch(value) {
  fireEvent.change(screen.getByLabelText('Game title'), { target: { value } })
}

describe('Iteration 4 library controls', () => {
  beforeEach(() => {
    getGames.mockImplementation(async (genre) => genre === 'RPG'
      ? [hades, stardewValley]
      : [hades, rocketLeague, stardewValley])
    getRecommendations.mockResolvedValue([hades, rocketLeague, stardewValley])
  })

  it('combines genre, play mode and title, and clears only the title filter', async () => {
    await openApp()
    fireEvent.change(screen.getByLabelText('Genre'), { target: { value: 'RPG' } })
    await waitFor(() => expect(library().queryByText('Loading games...')).toBeNull())
    playMode('Single-player')
    titleSearch('  HADES ')
    expect(library().getByRole('heading', { name: 'Hades' })).toBeTruthy()
    expect(library().queryByRole('heading', { name: 'Stardew Valley' })).toBeNull()
    titleSearch('')
    expect(library().getByRole('heading', { name: 'Stardew Valley' })).toBeTruthy()
    expect(library().queryByRole('heading', { name: 'Rocket League' })).toBeNull()
    expect(within(screen.getByLabelText('Play mode')).getByRole('option', { name: 'PvP' })).toBeTruthy()
    expect(getGames).toHaveBeenCalledTimes(2)
  })

  it('filters the library and recommendations by play mode without new API parameters', async () => {
    await openApp()
    playMode('PvP')
    expect(library().getAllByRole('heading', { level: 3 })).toHaveLength(1)
    expect(library().getByRole('heading', { name: 'Rocket League' })).toBeTruthy()
    minutes('30')
    search()
    await screen.findByText('Games for 30 min · All genres · PvP')
    const results = within(screen.getByRole('region', { name: 'Recommendations' }))
    expect(results.getAllByRole('heading', { level: 3 })).toHaveLength(1)
    expect(results.getByRole('heading', { name: 'Rocket League' })).toBeTruthy()
    expect(getRecommendations).toHaveBeenLastCalledWith(30, '')
    playMode('')
    expect(library().getAllByRole('heading', { level: 3 })).toHaveLength(3)
    expect(results.queryByRole('list')).toBeNull()
  })

  it('shows no matches and restores the library when the title is cleared', async () => {
    await openApp()
    titleSearch('not a game')
    expect(library().getByText('No games match that search.')).toBeTruthy()
    titleSearch('')
    expect(library().getAllByRole('heading', { level: 3 })).toHaveLength(3)
    expect(getGames).toHaveBeenCalledTimes(1)
  })

  it('ignores a pending search after play mode changes, then handles no matching play mode', async () => {
    let resolveSearch
    getRecommendations.mockImplementationOnce(() => new Promise((resolve) => { resolveSearch = resolve }))
    await openApp()
    minutes('30')
    search()
    playMode('PvP')
    resolveSearch([rocketLeague])
    await waitFor(() => expect(screen.getByRole('button', { name: 'Find Games' }).disabled).toBe(false))
    const results = within(screen.getByRole('region', { name: 'Recommendations' }))
    expect(results.queryByRole('list')).toBeNull()
    getRecommendations.mockResolvedValueOnce([hades])
    search()
    await screen.findByText('Games for 30 min · All genres · PvP')
    expect(results.getByText('No games in the library fit within that time.')).toBeTruthy()
  })
})

it('switches between light and dark mode without resetting the library filters', async () => {
  await openApp()
  titleSearch('hades')
  const toggle = screen.getByRole('button', { name: 'Dark mode' })
  expect(toggle.getAttribute('aria-pressed')).toBe('false')
  fireEvent.click(toggle)
  expect(screen.getByRole('button', { name: 'Light mode' }).getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByRole('main').parentElement.getAttribute('data-theme')).toBe('dark')
  expect(screen.getByLabelText('Game title').value).toBe('hades')
  expect(library().getByRole('heading', { name: 'Hades' })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Light mode' }))
  expect(screen.getByRole('main').parentElement.getAttribute('data-theme')).toBe('light')
  expect(getGames).toHaveBeenCalledTimes(1)
})

it('rediscover uses the same minute validation and genre, then clears old picks', async () => {
  await openApp()
  fireEvent.click(screen.getByRole('button', { name: 'Rediscover' }))
  expect(getRediscover).not.toHaveBeenCalled()
  minutes('60')
  fireEvent.change(screen.getByLabelText('Genre'), { target: { value: 'RPG' } })
  fireEvent.click(screen.getByRole('button', { name: 'Rediscover' }))
  await screen.findByText('Rediscover for 60 min · RPG')
  expect(getRediscover).toHaveBeenCalledWith(60, 'RPG')
  minutes('30')
  expect(screen.queryByText('Rediscover for 60 min · RPG')).toBeNull()
})

it('shows a Rediscover failure and allows retry with an empty result', async () => {
  getRediscover.mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce([])
  await openApp()
  minutes('60')
  fireEvent.click(screen.getByRole('button', { name: 'Rediscover' }))
  await screen.findByRole('alert')
  fireEvent.click(screen.getByRole('button', { name: 'Rediscover' }))
  await screen.findByText('No rediscover picks match these filters.')
})
