# Sprint 4 — acceptance and demonstration

**Due:** December 13, 2026 at 11:59 p.m. (20% of final grade). The assignment calls for a public repository URL, final commit ID, and an in-person demonstration in the final week of term. The Exceptional rubric also requires above-and-beyond functionality. No public cloud deployment or video is specified in the provided final sprint instructions.

## Local acceptance gate — complete before committing

Record actual pass/fail outcomes on your Windows machine. The supplied update is not a claim that the live database or browser journey has already passed.

| ID | Action | Expected result |
| --- | --- | --- |
| A01 | Start API without debugger; open `/api/movies` and `/api/movies/4`. | HTTP 200 JSON with catalogue and movie details; no credentials or ownership identifiers. |
| A02 | Start React; open homepage. | All five existing records (or current total), correct posters, titles, critic average out of 5, audience percentage. |
| A03 | Click Jurassic Park. | ID 4, poster, synopsis, director, genre, rating, runtime, published reviews with critic names. Verify 4.5/5 and 91% if seed data unchanged. |
| A04 | Click Parasite. | If reviews unchanged, no published reviews and Not rated; do not show a fake zero. |
| A05 | Check Avengers: Doomsday. | Null audience rating displays Not rated if seed data unchanged. |
| A06 | Search `jurassic`, then `spielberg`, change genre, sort by critic, sort by audience, reset. | Correct count, only matching movie cards, rated records before unrated, reset returns full catalogue. |
| A07 | Apply a search; open a result; use Back to movies. | Search, filters and previous scroll position restored. Repeat with the browser Back button, and refresh a direct `/movies/4` route. |
| A08 | Save a movie on the catalogue, open Watchlist, refresh, remove the saved movie. | State and count persist in this browser; the Watchlist button reads Remove; removing last movie produces an empty watchlist with a Discover movies action. Repeat from details page. |
| A09 | Use `/movies/999999` and `/movies/not-a-number`, then return to Discover. | Not-found state, not an infinite loading screen. |
| A10 | Stop API; refresh frontend; restart API; click Try again. | Readable connection error, successful recovery without browser reload after API is available. |
| A11 | After inactivity, open API then frontend. | Database resumes or shows recoverable loading/error feedback; no claim that cold-start timeouts are eliminated. |
| A12 | Inspect at 390px, 768px, 1440px using Chrome DevTools. | No horizontal scrolling; readable controls, scores and details; no clipped content. |
| A13 | Tab through header, controls, cards, Save and Back links. | Focus clearly visible, controls operate using keyboard, no nested links/buttons. |
| A14 | Verify a missing/broken poster using a disposable test record or DevTools request blocking. | Branded fallback, not broken image icon on the poster card. Restore test setup afterward. |
| A15 | Check API filtering with a draft review in a controlled test. | Draft not returned; published reviews only, names visible, no private Auth0 IDs. Do not publish a dummy review to real data merely for the demo. |
| A16 | Run `npm run build`, `npm run lint`, `npm test`, `git diff --check`. | Build succeeds, zero lint errors, all tests pass, no whitespace errors. |
| A17 | Verify `git remote -v`, inspect staged filenames, push main and confirm public repository. | No credentials, node_modules, build output or IDE cache staged. Record final commit ID after push. |

The automated test suite includes 56 mock movies across two pages. A larger live data set is not required just to demonstrate pagination. The tests use fixture data, not the real Azure database.

### Additional final-polish checks

| Check | Procedure | Expected result |
| --- | --- | --- |
| A18 | Load Discover, open a movie, then return within 60 seconds. Inspect Fetch/XHR in Chrome DevTools. | No repeat catalogue GET while cache is fresh; details GET still occurs. Scroll and filters restored. |
| A19 | Click Refresh. Repeat after leaving a catalogue view for more than 60 seconds. | A new catalogue GET occurs. The application does not poll in the background. |
| A20 | At 390px, 768px and desktop, compare rated/unrated cards and review layouts. | Critic and audience figures align; no clipped labels, overflow or unreadable metadata. |
| A21 | In an isolated test browser, seed an unavailable movie ID in the watchlist storage key `foulbananas-watchlist-v1`, open Watchlist and refresh. | Unavailable-item notice and Remove unavailable control appear. Removing the unavailable ID preserves valid saved films. Clear test storage afterwards. |
| A22 | Open the Watchlist, open a saved movie, then use Back to watchlist. | The saved view, filter parameters and prior scroll position are restored. |

## In-person demo — concise order

1. Start the API first and confirm it returns JSON. Keep MoviesAdmin available if needed.
2. Show the branded Discover page, poster catalogue, five-point critic average and distinct audience percentage. Explain that the API returns a paginated JSON object, and `getAllMovies()` retrieves every page.
3. Search by director/title, filter by genre and sort by score. Reset to the full catalogue. Explain these are client-side operations on the complete dataset.
4. Save Jurassic Park to the watchlist, show the list, refresh and remove it. Explain local storage and its limitation: no account or server-side writes. Demonstrate the explicit Remove action.
5. Open Jurassic Park; point out poster, synopsis, metadata, critic names, ratings and published reviews. Explain `Link`, `/movies/:id`, `useParams`, `getMovieById` and API-side `IsPublished` filtering. Show how a film without reviews differs.
6. Demonstrate responsive layout in Chrome DevTools. Explain the Bootstrap grid and custom CSS.
7. Show the relevant code: `Home.tsx`, `MovieGrid.tsx`, `MovieCard.tsx`, `MovieProfile.tsx`, `services/movieApi.ts`, `hooks/useRequest.ts`, `utils/movies.ts`, `App.tsx` and backend `FoulBananasApi/Program.cs`. Be able to explain the original implementation as well as the enhancements.
8. Mention the loading/error/retry handling, 60-second navigation cache and Refresh, SQL serverless limitation, and `npm test` results. Show the actual final commit and public repository.

## Submission

- Frontend: https://github.com/PlumyPlumPlum/FoulBananas
- Backend reference: https://github.com/PlumyPlumPlum/MoviesAdmin
- Final frontend commit: **record only after the verified final push** (`git rev-parse HEAD`).
- In-person demonstration: attend the required class session.

No final grade is guaranteed. Follow any course-specific academic integrity and AI disclosure requirements; ensure you understand and can explain every enhancement.
