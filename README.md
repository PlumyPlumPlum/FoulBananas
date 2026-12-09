# Foul Bananas

A public-facing movie discovery and review website developed for Web Application Programming at NSCC. Inspired by Rotten Tomatoes, Foul Bananas uses a React and TypeScript frontend to consume an existing read-only ASP.NET Core API. Movie and review administration stays in MoviesAdmin.

## Screenshots

### Discover Homepage

![Discover Homepage](docs/screenshots/homescreen.png)

### Movie Catalogue

![Movie Catalogue](docs/screenshots/movie_list.png)

### Movie Details

![Movie Details](docs/screenshots/movie_detail.png)

### Personal Watchlist

![Personal Watchlist](docs/screenshots/watchlist.png)

## Architecture

- **Frontend:** React, TypeScript, Vite, Bootstrap and React Router (declarative mode).
- **Backend:** ASP.NET Core Web API, Entity Framework Core and Azure SQL Database.
- **Media:** existing movie poster URLs served by Azure Blob Storage.
- **Administration:** separate ASP.NET Core MVC application with Auth0 administrator and critic roles.

Backend repository: https://github.com/PlumyPlumPlum/MoviesAdmin

The frontend does not connect directly to SQL Server and does not store credentials or private critic ownership information.

## Sprint 4 requirements

| Requirement | Implementation |
| --- | --- |
| 18: Show all movies, posters, titles and average critic scores | `getAllMovies()` follows every API page. `MovieGrid` maps the complete catalogue to reusable `MovieCard` components. Scores use the API's five-point average. |
| 19: Select a movie and see details and published reviews | React Router `Link` navigates to `/movies/:id`. `MovieDetails` retrieves the movie by ID, and `MovieProfile` presents its poster, synopsis, metadata, scores and published reviews. |
| 20: Show the critic's name | `MovieProfile` renders each public review's `reviewerName`. Draft filtering and public data projection remain in the backend. |

## Additional functionality

- Case-insensitive title/director search, genre filtering and five sort options; the controls operate on the full retrieved catalogue.
- Shareable search/filter/sort query parameters, with catalogue context and scroll position restored when returning from a movie.
- A 60-second in-memory catalogue cache reuses complete successful results during navigation. Refresh explicitly clears the cache and requests current data. Movie details are always requested separately.
- Featured film selected from actual catalogue records, preferring released titles and published review count (not a fabricated popularity ranking).
- Personal watchlist saved in browser local storage, accessible from the header and from movie cards or details. It requires no account and does not modify the server. Saved films can be removed directly, and unavailable catalogue records can be cleared from the watchlist.
- Distinct critic averages and audience percentages, with missing scores displayed as **Not rated** rather than zero.
- Responsive Bootstrap grid, custom cinematic styling, poster fallback for missing or broken URLs, keyboard focus indicators and reduced-motion support.
- Loading feedback, cancellation on navigation, per-request 120-second timeout, retry controls, empty results and not-found handling.
- Configurable public API URL and automated tests for catalogue utilities, API behavior and rendered component markup.

## Demonstration Catalogue

The application contains an expanded catalogue of movies
spanning multiple genres, decades and content classifications.

Movie information is managed through MoviesAdmin, with
posters stored in Azure Blob Storage and movie records
stored in Azure SQL Database.

Two demonstration critic accounts provide contrasting
reviews and ratings. Only published reviews contribute to
the public critic average.

The catalogue intentionally includes movies with multiple
reviews, single reviews, missing ratings and unpublished
draft reviews to demonstrate the application's business
rules and handling of incomplete data.

Audience scores are manually populated demonstration data
and do not represent ratings collected from Foul Bananas users.

## Run locally

Prerequisites: a Node.js version supported by the locked Vite dependencies, .NET 10 SDK, and a configured MoviesAdmin backend. Node 22.16.0 was used for the automated source tests; use the working Node installation already configured for the project. Keep database credentials in backend User Secrets or protected deployment settings.

1. From the MoviesAdmin repository, run the API with its HTTPS launch profile:

   ```powershell
   dotnet run --project .\FoulBananasApi\FoulBananasApi.csproj --launch-profile https
   ```

2. Check `https://localhost:7215/api/movies` in the browser. The free Azure SQL serverless database may need to resume after inactivity.
3. From the FoulBananas repository:

   ```powershell
   npm ci
   npm run dev
   ```

4. Open `http://localhost:5173`. Visual Studio 2026 users can also open `FoulBananas.slnx` and select the Chrome launch target. Vite uses strict port 5173 to match the API CORS policy.

The default API is `https://localhost:7215/api/movies`. To use another endpoint, copy `.env.example` to `.env.local` and set `VITE_MOVIE_API_URL`. This URL is public configuration, not a secret. The API must allow the actual frontend origin via CORS. Do not disable HTTPS certificate validation.

## Verification

```powershell
npm run build
npm run lint
npm test
```

The test script uses Node's built-in test runner, existing TypeScript and React dependencies, mocked HTTP responses and static React rendering. It does not modify the live database or prove browser layout/interaction. See [Sprint 4 acceptance and demo checklist](docs/SPRINT4-ACCEPTANCE.md) for live tests to perform before submitting.

## Final Technical Verification

Verified locally on December 9, 2026:

| Check | Result |
| --- | --- |
| TypeScript compilation | Passed |
| Vite production build | Passed |
| ESLint | Passed |
| Automated regression tests | 22 of 22 passed |
| MoviesAdmin build | Passed |
| FoulBananasApi build | Passed |

## Known limitations

- Azure SQL serverless may return a temporary connection error or timeout after inactivity. The API has SQL connection resiliency, and the UI offers a bounded wait and retry. A persistent network or database failure still requires investigation.
- The watchlist is local to the current browser; it is not a user account or cloud-synchronized list. Removed catalogue records are not displayed; the visitor can clear their saved IDs.
- Catalogue results may be up to 60 seconds old when returning from a movie. The open catalogue does not poll the API; use Refresh to see updates.
- The catalogue loads all pages for local searching/sorting, appropriate for this course project; a much larger production catalogue would benefit from server-side discovery and incremental rendering.
- Hero artwork uses the existing poster, not separate movie stills. Ratings are demonstration data stored in the course database. They are not independently collected public ratings.
- A deployed SPA needs a host configured to serve `index.html` for client routes; production deployment is not claimed here.

## Author

Sean Plumridge — NSCC IT Programming
