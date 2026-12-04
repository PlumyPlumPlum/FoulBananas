import type { MovieResponse, MovieDetail } from '../types/Movie';

const API_URL = 'https://localhost:7215/api/movies';

export async function getMovies(): Promise<MovieResponse> {
    const response = await fetch(API_URL);

    if (!response.ok) {
        throw new Error('Unable to retrieve movies.');
    }

    return response.json();
}

export async function getMovieById(
    id: string,
    signal?: AbortSignal
): Promise<MovieDetail> {
    const response = await fetch(`${API_URL}/${id}`, { signal });

    if (response.status === 404) {
        throw new Error('Movie not found.');
    }

    if (!response.ok) {
        throw new Error('Unable to retrieve movie details.');
    }

    return response.json();
}