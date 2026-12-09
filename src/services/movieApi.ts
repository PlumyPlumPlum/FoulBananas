import type { Movie, MovieResponse, MovieDetail } from '../types/Movie';

const API_URL = (import.meta.env?.VITE_MOVIE_API_URL || 'https://localhost:7215/api/movies').replace(/\/+$/, '');
const PAGE_SIZE = 50;
const REQUEST_TIMEOUT = 120_000;

// Keep each request bounded, including reading its JSON body. Navigation cancels it.
async function request<T>(url: string, signal: AbortSignal): Promise<T> {
    const controller = new AbortController();
    const cancel = () => controller.abort();
    signal.addEventListener('abort', cancel, { once: true });
    if (signal.aborted) cancel();
    let timedOut = false;
    const timer = setTimeout(() => {
        timedOut = true;
        controller.abort();
    }, REQUEST_TIMEOUT);

    try {
        const response = await fetch(url, { signal: controller.signal, cache: 'no-store' });
        if (response.status === 404) throw new Error('Movie not found.');
        if (!response.ok) throw new Error(`Movie service returned HTTP ${response.status}. Please try again.`);
        return await response.json() as T;
    } catch (error) {
        if (timedOut) throw new Error('The movie service took too long to respond. Try again in a moment.', { cause: error });
        if (error instanceof TypeError) throw new Error('Unable to reach the movie service. Check that the API is running and try again.', { cause: error });
        throw error;
    } finally {
        clearTimeout(timer);
        signal.removeEventListener('abort', cancel);
    }
}

export async function getMovies(page: number, signal: AbortSignal): Promise<MovieResponse> {
    return request<MovieResponse>(`${API_URL}?page=${page}&pageSize=${PAGE_SIZE}`, signal);
}

// The API returns a paginated object, not the entire catalogue in one response.
export async function getAllMovies(signal: AbortSignal): Promise<Movie[]> {
    const first = await getMovies(1, signal);
    const movies = new Map(first.movies.map(movie => [movie.id, movie]));
    for (let page = 2; page <= first.totalPages; page++) {
        const result = await getMovies(page, signal);
        if (result.page !== page || result.totalCount !== first.totalCount || result.totalPages !== first.totalPages) {
            throw new Error('The catalogue changed while loading. Please try again.');
        }
        result.movies.forEach(movie => movies.set(movie.id, movie));
    }
    if (movies.size !== first.totalCount) {
        throw new Error('The catalogue changed while loading. Please try again.');
    }
    return [...movies.values()];
}

export async function getMovieById(id: string, signal: AbortSignal): Promise<MovieDetail> {
    if (!/^\d+$/.test(id) || Number(id) < 1 || Number(id) > 2147483647) {
        throw new Error('Movie not found.');
    }
    return request<MovieDetail>(`${API_URL}/${encodeURIComponent(id)}`, signal);
}

// Reuse a complete, recently fetched catalogue during navigation. Never cache
// failed or cancelled requests, and never let an older request undo Refresh.
const CATALOGUE_TTL = 60_000;
let catalogueCache: { movies: Movie[]; expires: number } | null = null;
let cacheVersion = 0;

export function invalidateCatalogue() {
    catalogueCache = null;
    cacheVersion++;
}

export async function getCachedMovies(signal: AbortSignal): Promise<Movie[]> {
    signal.throwIfAborted();
    if (catalogueCache && Date.now() < catalogueCache.expires) {
        return catalogueCache.movies;
    }
    const version = cacheVersion;
    const movies = await getAllMovies(signal);
    signal.throwIfAborted();
    if (version === cacheVersion) {
        catalogueCache = { movies, expires: Date.now() + CATALOGUE_TTL };
    }
    return movies;
}
