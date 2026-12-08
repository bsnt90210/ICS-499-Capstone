# Frontend

React interface for MARS Game Finder. For the live site, project screenshot, test results and deployment details, see the [project README](../README.md).

## Run locally

Use Node 24.19.0, as specified in the repository's `.node-version`.

From the repository root, start the backend in one terminal:

```sh
cd server
npm ci
npm run dev
```

In another terminal, also starting from the repository root:

```sh
cd frontend
npm ci
npm run dev
```

Open the URL printed by Vite. Its development proxy forwards `/api` requests to Express at `http://localhost:3001`.

## Features and files

- `src/App.jsx`: input validation, search requests, filters, results and theme state.
- `src/components/GenreFilter.jsx`: genre selection for the library and searches.
- `src/components/CategoryFilter.jsx`: play-mode selection; narrows the library and returned search results in the browser.
- `src/components/TitleSearch.jsx`: case-insensitive title search for the library, combined with genre and play mode.
- `src/components/TimeInput.jsx`: Find Games and Rediscover controls. Minutes must be positive whole digits within JavaScript's safe-integer range.
- `src/components/GameCard.jsx`: shared card details, cover image and missing/broken-image fallback.
- `src/components/GameLibrary.jsx`: scrollable library.
- `src/components/RecommendationList.jsx`: results, search label, loading, empty and error messages.
- `src/services/filterGames.js`: browser-side play-mode and title filtering.
- `src/services/gameService.js`: requests to `/api/games`, `/api/genres`, `/api/recommendations` and `/api/rediscover`.
- `src/App.css`: retro layout and light/dark themes.

Game responses contain `id`, `title`, `genres`, `categories`, `estimatedMinutes`, `playtimeMinutes`, `lastPlayed` and `gamePictureUrl`. `genres` and `categories` are arrays; `lastPlayed` and `gamePictureUrl` can be null.

Find Games uses available time and genre, then applies the selected play mode in the browser. Rediscover returns up to five time/genre matches, prioritizing never-played games and then older play dates. Play mode narrows those returned picks. Title search affects only the library. Changing time, genre or play mode clears old results.

## Checks

Run from `frontend/`:

```sh
npm run lint
npm test
npm run test:coverage
npm run build
```

The current suite contains 36 tests. App tests mock API responses; card tests cover details and image fallback; service tests check request URLs; filtering tests cover play modes and title matching. Coverage thresholds are configured in `vitest.config.js`.

The production build is written to `dist/`. The repository's Render build creates it, and Express serves it together with the API.
