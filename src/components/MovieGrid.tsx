import type { Movie } from '../types/Movie';
import MovieCard from './MovieCard';

export default function MovieGrid({ movies, savedIds, onToggle, returnTo, savedView = false }: {
    movies: Movie[]; savedIds: number[]; onToggle: (id: number) => void; returnTo: string; savedView?: boolean;
}) {
    return (
        <div className="fb-movie-grid row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 row-cols-xl-5 g-3 g-xl-4">
            {movies.map(movie => (
                <div className="col" key={movie.id}>
                    <MovieCard movie={movie} saved={savedIds.includes(movie.id)}
                        onToggle={() => onToggle(movie.id)} returnTo={returnTo} savedView={savedView} />
                </div>
            ))}
        </div>
    );
}
