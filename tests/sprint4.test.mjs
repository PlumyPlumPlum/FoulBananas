import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

// Load our real, dependency-free TypeScript utilities and API service without Vite.
async function loadSource(relativePath) {
    const source = await readFile(new URL(relativePath, import.meta.url), 'utf8');
    const { outputText } = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2023 }
    });
    return import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
}
const { filterMovies, selectFeatured, formatRuntime, formatDate } = await loadSource('../src/utils/movies.ts');
const { getAllMovies, getMovieById, getCachedMovies, invalidateCatalogue } = await loadSource('../src/services/movieApi.ts');
const { parseWatchlist, toggleSavedMovie, removeSavedMovies } = await loadSource('../src/utils/watchlist.ts');
const { rememberCataloguePosition, getCataloguePosition, clearCataloguePosition } = await loadSource('../src/utils/cataloguePosition.ts');
const movie = (id, values = {}) => ({
    id, title: `Movie ${id}`, director: 'Director', releaseDate: '2020-01-01T00:00:00',
    posterUrl: null, runtimeMinutes: 127, genreId: 1, genre: 'Action',
    audienceRatingId: 1, contentRating: 'PG-13', audienceScore: null,
    publishedReviewCount: 0, averageCriticRating: null, ...values
});
const films = [movie(1, { title: 'Jurassic Park', director: 'Steven Spielberg', genreId: 10, genre: 'Adventure', averageCriticRating: 4.5, audienceScore: 91, publishedReviewCount: 2 }), movie(2, { title: 'Parasite', director: 'Bong Joon-ho', genreId: 16, genre: 'Thriller' }), movie(3, { title: 'Future film', releaseDate: '2099-01-01T00:00:00', averageCriticRating: 5, audienceScore: 0, publishedReviewCount: 3 }), movie(4, { title: 'Zero rating', averageCriticRating: 0, publishedReviewCount: 1 })];
const ids = values => values.map(value => value.id);
const response = body => Response.json(body);
const signal = () => new AbortController().signal;

test('search by title or director is case insensitive and trims whitespace', () => {
    assert.deepEqual(ids(filterMovies(films, ' JURASSIC ', '', 'title')), [1]);
    assert.deepEqual(ids(filterMovies(films, 'spielberg', '', 'title')), [1]);
});
test('search and genre filters combine and support empty results', () => {
    assert.deepEqual(ids(filterMovies(films, 'park', '10', 'title')), [1]);
    assert.deepEqual(filterMovies(films, 'park', '16', 'title'), []);
    assert.deepEqual(ids(filterMovies(films, '', '16', 'title')), [2]);
});
test('critic and audience sorting puts null scores below genuine zero scores', () => {
    assert.deepEqual(ids(filterMovies(films, '', '', 'critic')), [3, 1, 4, 2]);
    assert.deepEqual(ids(filterMovies(films, '', '', 'audience')), [1, 3, 2, 4]);
});
test('title and date sorts do not mutate the original list', () => {
    assert.deepEqual(ids(filterMovies(films, '', '', 'title')), [3, 1, 2, 4]);
    assert.equal(filterMovies(films, '', '', 'newest')[0].id, 3);
    assert.equal(filterMovies(films, '', '', 'oldest').at(-1).id, 3);
    assert.deepEqual(ids(films), [1, 2, 3, 4]);
});
test('featured selection favours a released reviewed movie and handles an empty catalogue', () => {
    assert.equal(selectFeatured(films, '2026-12-09').id, 1);
    assert.equal(selectFeatured([], '2026-12-09'), undefined);
});
test('runtime and nullable date formatting', () => {
    assert.equal(formatRuntime(127), '2h 7m');
    assert.equal(formatRuntime(45), '45m');
    assert.equal(formatDate(null), '');
    assert.equal(formatDate('not-a-date'), '');
    assert.match(formatDate('1993-06-11T00:00:00'), /1993/);
});

test('catalogue retrieves every API page, using pageSize 50', async t => {
    const data = Array.from({ length: 56 }, (_, i) => movie(i + 1));
    const requests = [];
    t.mock.method(globalThis, 'fetch', async url => {
        const { searchParams } = new URL(url);
        const page = Number(searchParams.get('page'));
        assert.equal(searchParams.get('pageSize'), '50');
        requests.push(page);
        return response({ page, pageSize: 50, totalCount: 56, totalPages: 2, movies: data.slice((page - 1) * 50, page * 50) });
    });
    assert.deepEqual(await getAllMovies(signal()), data);
    assert.deepEqual(requests, [1, 2]);
});
test('empty catalogue stays empty', async t => {
    t.mock.method(globalThis, 'fetch', async () => response({ page: 1, pageSize: 50, totalCount: 0, totalPages: 0, movies: [] }));
    assert.deepEqual(await getAllMovies(signal()), []);
});
test('incomplete or changing catalogue is not silently accepted', async t => {
    t.mock.method(globalThis, 'fetch', async () => response({ page: 1, pageSize: 50, totalCount: 2, totalPages: 1, movies: [movie(1)] }));
    await assert.rejects(getAllMovies(signal()), /catalogue changed/);
});
test('details service returns synopsis and reviews unchanged', async t => {
    const data = { ...films[0], synopsis: 'Fixture synopsis', reviews: [{ id: 1, reviewerName: 'Fixture critic', rating: 4, description: 'Fixture review', publishedDate: null }] };
    t.mock.method(globalThis, 'fetch', async url => {
        assert.match(url, /\/api\/movies\/1$/);
        return response(data);
    });
    assert.deepEqual(await getMovieById('1', signal()), data);
});
test('invalid ID does not send a request', async t => {
    const mock = t.mock.method(globalThis, 'fetch', async () => { throw new Error('unexpected fetch'); });
    for (const id of ['abc', '-1', '0', '2147483648']) await assert.rejects(getMovieById(id, signal()), /Movie not found/);
    assert.equal(mock.mock.callCount(), 0);
});
test('404 returns a readable movie-not-found message', async t => {
    t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 404 }));
    await assert.rejects(getMovieById('999', signal()), /Movie not found/);
});
test('HTTP 503 and network failures return readable errors and retry can recover', async t => {
    let attempts = 0;
    t.mock.method(globalThis, 'fetch', async () => {
        attempts++;
        if (attempts === 1) return new Response('', { status: 503 });
        if (attempts === 2) throw new TypeError('network error');
        return response({ page: 1, pageSize: 50, totalCount: 1, totalPages: 1, movies: [films[0]] });
    });
    await assert.rejects(getAllMovies(signal()), /HTTP 503/);
    await assert.rejects(getAllMovies(signal()), /Unable to reach/);
    assert.deepEqual(await getAllMovies(signal()), [films[0]]);
});
test('caller abort cancels the underlying fetch', async t => {
    const controller = new AbortController();
    t.mock.method(globalThis, 'fetch', async (_url, options) => new Promise((_, reject) => {
        if (options.signal.aborted) reject(options.signal.reason);
        else options.signal.addEventListener('abort', () => reject(options.signal.reason), { once: true });
    }));
    const pending = getMovieById('1', controller.signal);
    controller.abort();
    await assert.rejects(pending, { name: 'AbortError' });
});
test('a stuck connection reaches the configured 120-second request timeout', async t => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    t.mock.method(globalThis, 'fetch', async (_url, options) => new Promise((_, reject) => {
        options.signal.addEventListener('abort', () => reject(options.signal.reason), { once: true });
    }));
    const pending = getMovieById('1', signal());
    t.mock.timers.tick(120_000);
    await assert.rejects(pending, /took too long/);
});

// Render real components with React's server renderer. This is a markup test,
// not a replacement for browser navigation, layout or live API testing.
test('rendered movie grid and profile expose required content and honest empty states', async () => {
    const { mkdtemp, writeFile, rm } = await import('node:fs/promises');
    const { join } = await import('node:path');
    const { fileURLToPath, pathToFileURL } = await import('node:url');
    const React = (await import('react')).default;
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { MemoryRouter } = await import('react-router');
    // Compile the UI modules into an isolated temp folder under this project,
    // so Node can resolve the same React and React Router dependencies.
    const folder = await mkdtemp(fileURLToPath(new URL('../.component-test-', import.meta.url)));
    try {
        const paths = ['utils/movies.ts', 'utils/cataloguePosition.ts', 'components/Poster.tsx', 'components/ScorePair.tsx', 'components/SaveButton.tsx', 'components/MovieCard.tsx', 'components/MovieGrid.tsx', 'components/MovieProfile.tsx'];
        for (const path of paths) {
            const source = await readFile(new URL(`../src/${path}`, import.meta.url), 'utf8');
            const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2023, jsx: ts.JsxEmit.ReactJSX } });
            const js = outputText.replace(/(from\s+['"])(\.[^'"]+)(['"])/g, (_, start, specifier, end) => `${start}./${specifier.split('/').at(-1)}.mjs${end}`);
            await writeFile(join(folder, path.split('/').at(-1).replace(/\.tsx?$/, '.mjs')), js);
        }
        const MovieGrid = (await import(pathToFileURL(join(folder, 'MovieGrid.mjs')).href)).default;
        const MovieProfile = (await import(pathToFileURL(join(folder, 'MovieProfile.mjs')).href)).default;
        const rated = { ...films[0], posterUrl: 'https://example.invalid/fixture-poster.jpg' };
        const grid = renderToStaticMarkup(React.createElement(MemoryRouter, {}, React.createElement(MovieGrid, { movies: [rated, films[1]], savedIds: [1], onToggle() {}, returnTo: '/?q=park' })));
        assert.match(grid, /href="\/movies\/1"/);
        assert.match(grid, /Jurassic Park poster/);
        assert.match(grid, /4\.5<small>\/5<\/small>/);
        assert.match(grid, /No poster available for Parasite/);
        assert.match(grid, /Not rated/);
        assert.match(grid, /aria-pressed="true"/);
        assert.match(grid, /fb-scores-compact/);
        assert.match(grid, /View details for Jurassic Park/);
        const saved = renderToStaticMarkup(React.createElement(MemoryRouter, {}, React.createElement(MovieGrid, { movies: [rated], savedIds: [1], onToggle() {}, returnTo: '/?view=saved', savedView: true })));
        assert.match(saved, /Remove Jurassic Park from watchlist/);
        assert.match(saved, /<\/svg>Remove<\/button>/);
        const detail = renderToStaticMarkup(React.createElement(MovieProfile, { movie: { ...rated, synopsis: 'Test synopsis', reviews: [{ id: 1, reviewerName: 'Fixture critic', rating: 4, description: 'Test review', publishedDate: '2026-12-01T00:00:00' }] }, saved: false, onToggle() {} }));
        assert.match(detail, /Fixture critic/);
        assert.match(detail, /Test review/);
        assert.match(detail, /Test synopsis/);
        assert.match(detail, /Movie ID: 1/);
        const empty = renderToStaticMarkup(React.createElement(MovieProfile, { movie: { ...films[1], synopsis: '', reviews: [] }, saved: false, onToggle() {} }));
        assert.match(empty, /No published critic reviews yet/);
    } finally {
        await rm(folder, { recursive: true, force: true });
    }
});


test('watchlist validates stored IDs, deduplicates, and tolerates malformed storage', () => {
    assert.deepEqual(parseWatchlist('[1,2,2,-1,0,1.5,"4",null]'), [1, 2]);
    assert.deepEqual(parseWatchlist('invalid JSON'), []);
    assert.deepEqual(parseWatchlist('{"id":1}'), []);
    assert.deepEqual(parseWatchlist(null), []);
});
test('watchlist toggles and removes only selected unavailable IDs without mutating state', () => {
    const original = [1, 2, 3];
    assert.deepEqual(toggleSavedMovie(original, 2), [1, 3]);
    assert.deepEqual(toggleSavedMovie(original, 4), [1, 2, 3, 4]);
    assert.deepEqual(removeSavedMovies(original, [1, 99, 1]), [2, 3]);
    assert.deepEqual(original, [1, 2, 3]);
});
test('scroll checkpoint matches the exact catalogue URL and resets on new navigation', () => {
    clearCataloguePosition();
    assert.equal(getCataloguePosition('/'), undefined);
    rememberCataloguePosition('/?q=park', 620);
    assert.equal(getCataloguePosition('/?q=park'), 620);
    assert.equal(getCataloguePosition('/?view=saved'), undefined);
    rememberCataloguePosition('/?view=saved', -10);
    assert.equal(getCataloguePosition('/?view=saved'), 0);
    clearCataloguePosition();
    assert.equal(getCataloguePosition('/?view=saved'), undefined);
});

test('catalogue cache reuses fresh results, expires after 60 seconds, and supports explicit refresh', async t => {
    invalidateCatalogue();
    let now = 100_000;
    t.mock.method(Date, 'now', () => now);
    let requests = 0;
    t.mock.method(globalThis, 'fetch', async () => {
        requests++;
        return response({ page: 1, pageSize: 50, totalCount: 1, totalPages: 1, movies: [movie(requests)] });
    });
    assert.deepEqual(ids(await getCachedMovies(signal())), [1]);
    now += 59_999;
    assert.deepEqual(ids(await getCachedMovies(signal())), [1]);
    assert.equal(requests, 1);
    now++;
    assert.deepEqual(ids(await getCachedMovies(signal())), [2]);
    invalidateCatalogue();
    assert.deepEqual(ids(await getCachedMovies(signal())), [3]);
    assert.equal(requests, 3);
    invalidateCatalogue();
});
test('a failed or cancelled catalogue request is not cached', async t => {
    invalidateCatalogue();
    let attempts = 0;
    const controller = new AbortController();
    t.mock.method(globalThis, 'fetch', async () => {
        attempts++;
        if (attempts === 1) return new Response('', { status: 503 });
        if (attempts === 2) controller.abort();
        return response({ page: 1, pageSize: 50, totalCount: 1, totalPages: 1, movies: [movie(attempts)] });
    });
    await assert.rejects(getCachedMovies(signal()), /HTTP 503/);
    await assert.rejects(getCachedMovies(controller.signal), { name: 'AbortError' });
    assert.deepEqual(ids(await getCachedMovies(signal())), [3]);
    const cancelled = new AbortController();
    cancelled.abort();
    await assert.rejects(getCachedMovies(cancelled.signal), { name: 'AbortError' });
    assert.equal(attempts, 3);
    invalidateCatalogue();
});
test('a request begun before refresh cannot overwrite the new catalogue cache', async t => {
    invalidateCatalogue();
    let resolveOld;
    let requests = 0;
    const page = id => ({ page: 1, pageSize: 50, totalCount: 1, totalPages: 1, movies: [movie(id)] });
    t.mock.method(globalThis, 'fetch', async () => {
        requests++;
        if (requests === 1) return new Promise(resolve => { resolveOld = resolve; });
        return response(page(2));
    });
    const pending = getCachedMovies(signal());
    invalidateCatalogue();
    assert.deepEqual(ids(await getCachedMovies(signal())), [2]);
    resolveOld(response(page(1)));
    assert.deepEqual(ids(await pending), [1]);
    assert.deepEqual(ids(await getCachedMovies(signal())), [2]);
    assert.equal(requests, 2);
    invalidateCatalogue();
});
