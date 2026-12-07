import { useEffect, useRef, useState } from 'react'
import GameLibrary from './components/GameLibrary.jsx'
import GenreFilter from './components/GenreFilter.jsx'
import CategoryFilter from './components/CategoryFilter.jsx'
import TitleSearch from './components/TitleSearch.jsx'
import { filterGames, playModesOf } from './services/filterGames.js'
import TimeInput from './components/TimeInput.jsx'
import RecommendationList from './components/RecommendationList.jsx'
import { getGames, getGenres, getRecommendations, getRediscover } from './services/gameService.js'
import './App.css'

function App() {
  const [darkMode, setDarkMode] = useState(false)
  const [games, setGames] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [genres, setGenres] = useState([])
  const [selectedGenre, setSelectedGenre] = useState('')
  const [genresLoading, setGenresLoading] = useState(true)
  const [genresError, setGenresError] = useState(false)
  const [playModes, setPlayModes] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [title, setTitle] = useState('')
  const [minutes, setMinutes] = useState('')
  const [validationError, setValidationError] = useState('')
  const [recommendations, setRecommendations] = useState([])
  const [recommendationsLoading, setRecommendationsLoading] = useState(false)
  const [recommendationsError, setRecommendationsError] = useState(false)
  const [searched, setSearched] = useState(false)
  const [searchLabel, setSearchLabel] = useState('')
  const [rediscover, setRediscover] = useState(false)
  const searchVersion = useRef(0)

  useEffect(() => {
    let active = true

    getGenres()
      .then((names) => {
        if (active) setGenres(names)
      })
      .catch(() => {
        if (active) setGenresError(true)
      })
      .finally(() => {
        if (active) setGenresLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true

    getGames(selectedGenre)
      .then((library) => {
        if (active) {
          setGames(library)
          if (!selectedGenre) setPlayModes(playModesOf(library))
        }
      })
      .catch(() => {
        if (active) setError(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [selectedGenre])

  function handleGenreChange(genre) {
    if (genre === selectedGenre) return
    clearSearch()
    setSelectedGenre(genre)
    setLoading(true)
    setError(false)
  }

  function handleCategoryChange(category) {
    clearSearch()
    setSelectedCategory(category)
  }

  function clearSearch() {
    searchVersion.current += 1
    setRecommendations([])
    setRecommendationsError(false)
    setSearched(false)
    setSearchLabel('')
  }

  async function handleFindGames(event, rediscoverSearch = false) {
    event.preventDefault()
    if (recommendationsLoading) return
    const availableMinutes = Number(minutes)

    if (!/^[1-9][0-9]*$/.test(minutes) || !Number.isSafeInteger(availableMinutes)) {
      setValidationError('Enter a time greater than zero in whole minutes.')
      clearSearch()
      return
    }

    setValidationError('')
    clearSearch()
    const version = searchVersion.current
    setRecommendationsLoading(true)
    setRediscover(rediscoverSearch)

    try {
      const results = await (rediscoverSearch ? getRediscover : getRecommendations)(availableMinutes, selectedGenre)
      if (version !== searchVersion.current) return
      setRecommendations(results)
      setSearchLabel(`${rediscoverSearch ? 'Rediscover' : 'Games'} for ${availableMinutes} min · ${selectedGenre || 'All genres'}${selectedCategory ? ` · ${selectedCategory}` : ''}`)
      setSearched(true)
    } catch {
      if (version === searchVersion.current) setRecommendationsError(true)
    } finally {
      setRecommendationsLoading(false)
    }
  }

  function handleMinutesChange(value) {
    if (value !== minutes) clearSearch()
    setMinutes(value)
    setValidationError('')
  }

  const visibleGames = filterGames(games, { category: selectedCategory, title })
  const visibleRecommendations = filterGames(recommendations, { category: selectedCategory })

  return (
    <div className="app" data-theme={darkMode ? 'dark' : 'light'}>
      <main>
        <header className="app-header">
          <div>
            <h1>MARS Game Finder</h1>
            <p>Find a game that fits the time you have available.</p>
          </div>
          <button
            type="button"
            className="theme-toggle"
            aria-pressed={darkMode}
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? 'Light mode' : 'Dark mode'}
          </button>
        </header>
        <div className="filter-row">
          <GenreFilter
            genres={genres}
            selectedGenre={selectedGenre}
            onGenreChange={handleGenreChange}
            loading={genresLoading}
            error={genresError}
          />
          <CategoryFilter
            categories={playModes}
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategoryChange}
          />
        </div>
        <TimeInput
          minutes={minutes}
          onMinutesChange={handleMinutesChange}
          onSubmit={handleFindGames}
          onRediscover={(event) => handleFindGames(event, true)}
          loading={recommendationsLoading}
          validationError={validationError}
        />
        <RecommendationList
          games={visibleRecommendations}
          searched={searched}
          loading={recommendationsLoading}
          error={recommendationsError}
          searchLabel={searchLabel}
          rediscover={rediscover}
        />
        <TitleSearch title={title} onTitleChange={setTitle} />
        <GameLibrary games={visibleGames} loading={loading} error={error} />
      </main>
    </div>
  )
}

export default App
