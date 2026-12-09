// Store only movie IDs, never private user or review data.
export function parseWatchlist(raw: string | null): number[] {
    try {
        const value: unknown = JSON.parse(raw ?? '[]');
        if (Array.isArray(value)) {
            return [...new Set(value.filter((id): id is number => Number.isSafeInteger(id) && id > 0))];
        }
    } catch { /* A malformed stored value should not prevent browsing. */ }
    return [];
}

export function toggleSavedMovie(ids: number[], id: number): number[] {
    return ids.includes(id) ? ids.filter(saved => saved !== id) : [...ids, id];
}

export function removeSavedMovies(ids: number[], removed: number[]): number[] {
    const remove = new Set(removed);
    return ids.filter(id => !remove.has(id));
}
