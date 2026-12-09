
# MARS Game Finder

[![CI](https://github.com/bsnt90210/ICS-499-Capstone/actions/workflows/hello.yml/badge.svg?branch=main)](https://github.com/bsnt90210/ICS-499-Capstone/actions/workflows/hello.yml)

[Open the live app](https://mars-game-finder.onrender.com/) · [Watch the demo video (2:55)](https://github.com/bsnt90210/ICS-499-Capstone/releases/download/iteration-4/mars-demo.mp4)

![MARS Game Finder with genre and play-mode filters, time search, and game cards](docs/ui-final.png)

MARS Game Finder helps you pick a game when you have a limited amount of time to play. Enter the minutes you have, and it returns games with estimated sessions that fit. A game that takes exactly that long is included, and shorter sessions appear first.

The app uses React for the page, Express for the API, and SQLite to store the games loaded from `tester.csv`.

## Iteration 4 progress

The frontend supports genre filtering, play-mode filtering, and case-insensitive game title searches. Users can combine filters to narrow down the game library and use Find Games to receive recommendations based on their available time and selected filters.

Cards display game cover images, genres, play modes, estimated session length, total hours played, and the last-played date. A missing play date shows as "Never played."

Iteration 4 also introduces Rediscover recommendations, which prioritize games that have never been played, along with a dark mode option.

The minutes field accepts plain positive whole numbers within the safe integer range. Blank input, decimals, negative numbers, and values such as `3e1` show a validation message without sending a search request.

The integrated Iteration 4 application uses a sample library of 103 games. The library and recommendations include genre names, play modes, and sample play history.

The dataset is sample data. Genres and play modes come from Steam store data, while session lengths, playtimes, and play dates are hand-entered examples. The app does not connect to a Steam account. Steam account integration and AI-generated recommendation explanations remain future work.

## Run locally

Use Node 24.19.0 (see `.node-version`).

Clone the repository:

```sh
git clone https://github.com/bsnt90210/ICS-499-Capstone.git
cd ICS-499-Capstone
```

In separate terminals, from the repository root:

```sh
cd server
npm ci
npm run dev
```

```sh
cd frontend
npm ci
npm run dev
```

Open the local URL printed by Vite. It forwards `/api` requests to Express on port 3001. Run these commands from the folder containing `frontend/`, `server/`, and `tester.csv`.

## Check the app

After installing dependencies in both packages, run the following commands from the repository root:

```sh
cd frontend && npm run lint && npm run test:coverage && npm run build
cd ../server && npm run test:coverage
```

The frontend has 36 Vitest tests covering input validation, filtering, card fields, API requests, empty and error messages, and recommendation behavior.

The backend has 3 automated tests covering API behavior, CSV validation, database initialization, and Rediscover functionality.

Run `npm test` or `npm run test:coverage` from `frontend/`. Run `npm run test:coverage` from `server/` for the API and CSV tests. Both packages have locked test dependencies and CI coverage gates. Frontend tests use simulated API responses; backend tests start real temporary servers.

The backend tests use a temporary CSV and database. The server reloads `tester.csv` into SQLite on startup, so games removed from the CSV are removed from the database too.

### Coverage results

The following results were recorded on December 7, 2026, at commit `9f7c432`.

| Metric | Frontend | Backend |
|---|---:|---:|
| Statements | 91.48% | 96.65% |
| Branches | 87.16% | 91.35% |
| Functions | 93.33% | 100% |
| Lines | 95.08% | 96.65% |

All 39 automated tests passed, and both packages met their configured coverage thresholds.

## API

The current backend has these routes:

- `GET /api/health` checks whether the server is running.
- `GET /api/games` returns the sample library.
- `GET /api/genres` returns available genre names.
- `GET /api/recommendations?availableMinutes=30` returns games with estimated sessions of 30 minutes or less.
- `GET /api/rediscover?availableMinutes=60` returns up to five games, with never-played games first, then older play dates.

The library, Find Games and Rediscover accept an optional `genre`. For example, `/api/recommendations?availableMinutes=60&genre=Strategy` returns Strategy games that fit within 60 minutes. Play-mode and title filtering happen in the browser.

Each game includes `id`, `title`, `genres`, `categories`, `estimatedMinutes`, `playtimeMinutes`, `lastPlayed` and `gamePictureUrl`. The last-played date is `YYYY-MM-DD` or null. Missing image URLs are null.

## Performance

Basic performance testing was conducted on December 7, 2026, against the live application using Chrome DevTools with caching disabled after the service had warmed up.

| Test | Run 1 | Run 2 | Run 3 |
|---|---:|---:|---:|
| Page network finish | 761 ms | 921 ms | 735 ms |
| 30-minute recommendation | 113 ms | 113 ms | 149 ms |

All six measurements were below the project's 3,000 ms performance target. These results represent basic performance checks, not full load or stress testing.

## Render

`render.yaml` builds the frontend and starts Express on one Render service, so the page and API use the same URL. The health check uses `/api/health`. The free service may take a minute to wake up.

SQLite is rebuilt from the bundled CSV when the server starts. Changes made only in the database are not saved across rebuilds.

The checked-in GitHub Actions workflow runs frontend lint, tests, and build, plus backend syntax checks and tests, on pushes and pull requests. Both jobs also run coverage gates, upload HTML coverage reports, and run `npm audit --audit-level=high`.

As of December 7, 2026, the frontend has zero reported vulnerabilities. The backend coverage tooling has four moderate dependency findings. Neither package has reported high or critical vulnerabilities, and both pass the agreed security gate.

On October 31, we set Render's auto-deploy option to "After CI Checks Pass" and protected `main` on GitHub. Changes now go through a pull request, with the branch up to date and both "Frontend lint & build" and "Backend install & test" passing before merge. The rules also apply to admins.

## Tech stack and architecture

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8 |
| Backend | Node.js 24, Express 5 |
| Database | SQLite (built-in `node:sqlite`), loaded from `tester.csv` with `csv-parse` |
| Testing | Vitest (frontend), Node test runner with c8 coverage (backend) |
| CI/CD | GitHub Actions; Render deploys after CI passes |

```mermaid
flowchart LR
    U[Player's browser] -->|page and /api requests| E
    subgraph Render web service
        E[Express API<br/>server/src/server.js] --> D[(SQLite)]
        E -->|serves| F[Built React app]
    end
    C[tester.csv] -->|loaded on startup| D
```

- **Browser (React):** `App.jsx` holds the page state. Components in `frontend/src/components` render the filters, time input, title search, recommendations and game cards. `gameService.js` calls the API, and `filterGames.js` applies play-mode and title filtering in the browser.
- **API (Express):** `server/src/server.js` serves the built frontend and the `/api` routes, and handles time and genre filtering for Find Games and Rediscover.
- **Data (SQLite):** on startup, the server rebuilds the database from `tester.csv`. The schema is in `server/sql`.

## Team

Team MARS, ICS 499 Software Engineering and Capstone Project, Metropolitan State University, Fall 2026.

| Member | Iteration 4 role |
|---|---|
| Suraz Basnet | Frontend and release |
| Andrey Yefremov | Backend additions |
| Muniib Omar | CI, test coverage, performance and V&V |
| Ronald Johnson | Final report, user manual, presentation and submission package |

## AI use disclosure

We used AI tools during the project and reviewed everything they produced before keeping it.

- **Claude** helped with early planning, CI setup, diagrams and some coding and troubleshooting.
- **ChatGPT and Codex** helped with frontend development, backend test updates, documentation, the final report and the presentation.
- **Gemini** helped troubleshoot deployment.

AI-suggested code was kept only after it passed lint, the automated test suites and the CI coverage gates. The final report includes the full disclosure, and each team member's AI-use form is in the submission package.
