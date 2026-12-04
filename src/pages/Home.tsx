import { useEffect, useState } from 'react';
import type { Movie } from '../types/Movie';
import { getMovies } from '../services/movieApi';
import { Link } from 'react-router';
export default function Home() {
    const [movies, setMovies] = useState<Movie[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        getMovies()
            .then(data => setMovies(data.movies))
            .catch(() => setError('Unable to load movies.'))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return <p>Loading movies...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    return (
        <section>
            <h1>Explore Movies</h1>

            {movies.map(movie => (
                <article key={movie.id}>
                    <h2>
                <Link to={`/movies/${movie.id}`}>
                    {movie.title}
                </Link>
                </h2>
                    <p>{movie.director}</p>
                    <p>{movie.genre}</p>
                </article>
            ))}
        </section>
    );
}