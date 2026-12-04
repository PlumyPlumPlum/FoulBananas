import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import type { MovieDetail } from '../types/Movie';
import { getMovieById } from '../services/movieApi';

type MovieResult =
    | { id: string; movie: MovieDetail }
    | { id: string; error: string };

export default function MovieDetails() {
    const { id } = useParams();

    const [result, setResult] = useState<MovieResult | null>(null);

    useEffect(() => {
        if (!id) return;

        const controller = new AbortController();

        getMovieById(id, controller.signal)
            .then(movie => setResult({ id, movie }))
            .catch(error => {
                if (!controller.signal.aborted) {
                    setResult({ id, error: error.message });
                }
            });

        return () => controller.abort();
    }, [id]);

    if (!id) {
        return <p>Invalid movie ID.</p>;
    }

    if (!result || result.id !== id) {
        return <p>Loading movie...</p>;
    }

    if ('error' in result) {
        return (
            <section>
                <p>{result.error}</p>
                <Link to="/">Back to Movies</Link>
            </section>
        );
    }

    const movie = result.movie;

    return (
        <section>
            <Link to="/">Back to Movies</Link>

            <h1>{movie.title}</h1>

            {movie.posterUrl && (
                <img
                    src={movie.posterUrl}
                    alt={`${movie.title} poster`}
                    width="250"
                />
            )}

            <p>Directed by {movie.director}</p>
            <p>Release year: {movie.releaseDate.slice(0, 4)}</p>
            <p>Genre: {movie.genre}</p>
            <p>Content rating: {movie.contentRating}</p>
            <p>Runtime: {movie.runtimeMinutes} minutes</p>

            <h2>Critic Score</h2>

            <p>
                {movie.averageCriticRating !== null
                    ? `${movie.averageCriticRating.toFixed(1)}/5`
                    : 'Not yet rated'}
            </p>

            <h2>Audience Score</h2>

            <p>
                {movie.audienceScore !== null
                    ? `${movie.audienceScore}%`
                    : 'Not yet rated'}
            </p>

            <h2>Synopsis</h2>
            <p>{movie.synopsis}</p>

            <h2>Critic Reviews ({movie.publishedReviewCount})</h2>

            {movie.reviews.length === 0 && (
                <p>No published critic reviews yet.</p>
            )}

            {movie.reviews.map(review => (
                <article key={review.id}>
                    <h3>{review.reviewerName ?? 'Critic'}</h3>
                    <p>Rating: {review.rating}/5</p>
                    <p>{review.description}</p>
                    <hr />
                </article>
            ))}

            <small>Movie ID: {movie.id}</small>
        </section>
    );
}