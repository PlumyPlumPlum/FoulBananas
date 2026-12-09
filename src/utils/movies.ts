import type { Movie } from '../types/Movie';

export const SORT_OPTIONS = [
    ['title', 'Title: A–Z'],
    ['critic', 'Highest critic score'],
    ['audience', 'Highest audience score'],
    ['newest', 'Newest release'],
    ['oldest', 'Oldest release'],
] as const;
export type MovieSort = typeof SORT_OPTIONS[number][0];

export function formatRuntime(minutes: number) {
    const hours = Math.floor(minutes / 60);
    const remainder = minutes % 60;
    return hours ? `${hours}h ${remainder}m` : `${minutes}m`;
}

export function formatDate(value: string | null) {
    if (!value) return '';
    const date = new Date(`${value.slice(0, 10)}T00:00:00Z`);
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-CA', {
        month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC'
    });
}

function compareScore(a: number | null, b: number | null) {
    return (b ?? -1) - (a ?? -1);
}

export function filterMovies(movies: Movie[], search: string, genre: string, sort: MovieSort) {
    const term = search.trim().toLocaleLowerCase();
    return movies.filter(movie =>
        (!term || `${movie.title} ${movie.director}`.toLocaleLowerCase().includes(term)) &&
        (!genre || String(movie.genreId) === genre)
    ).sort((a, b) => {
        const order = sort === 'critic' ? compareScore(a.averageCriticRating, b.averageCriticRating)
            : sort === 'audience' ? compareScore(a.audienceScore, b.audienceScore)
            : sort === 'newest' ? b.releaseDate.localeCompare(a.releaseDate)
            : sort === 'oldest' ? a.releaseDate.localeCompare(b.releaseDate) : 0;
        return order || a.title.localeCompare(b.title) || a.id - b.id;
    });
}

// Prefer a released, well-reviewed title; do not invent a popularity metric.
export function selectFeatured(movies: Movie[], today = new Date().toISOString().slice(0, 10)) {
    const released = movies.filter(movie => movie.releaseDate.slice(0, 10) <= today);
    return [...(released.length ? released : movies)].sort((a, b) =>
        b.publishedReviewCount - a.publishedReviewCount ||
        compareScore(a.averageCriticRating, b.averageCriticRating) || a.id - b.id
    )[0];
}
