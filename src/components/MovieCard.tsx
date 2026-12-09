import { Link } from 'react-router';
import type { Movie } from '../types/Movie';
import Poster from './Poster';
import ScorePair from './ScorePair';
import SaveButton from './SaveButton';
import { formatRuntime } from '../utils/movies';
import { rememberCataloguePosition } from '../utils/cataloguePosition';

export default function MovieCard({ movie, saved, onToggle, returnTo, savedView = false }: {
    movie: Movie; saved: boolean; onToggle: () => void; returnTo: string; savedView?: boolean;
}) {
    return (
        <article className="fb-movie-card h-100">
            <Link className="fb-movie-link" to={`/movies/${movie.id}`} state={{ returnTo }} onClick={() => rememberCataloguePosition(returnTo, window.scrollY)} aria-label={`View details for ${movie.title}`}>
                <div className="fb-card-art"><Poster title={movie.title} url={movie.posterUrl} />
                    <span className="fb-card-open" aria-hidden="true">↗</span>
                </div>
                <div className="fb-movie-info">
                    <p className="fb-movie-meta">{movie.releaseDate.slice(0, 4)} · {movie.genre}</p>
                    <h3>{movie.title}</h3>
                    <p className="fb-movie-director">{movie.director}</p>
                    <p className="fb-movie-meta">{movie.contentRating} · {formatRuntime(movie.runtimeMinutes)}</p>
                </div>
            </Link>
            <div className="fb-card-bottom">
                <ScorePair movie={movie} compact />
                <SaveButton title={movie.title} saved={saved} onToggle={onToggle} removeMode={savedView} />
            </div>
        </article>
    );
}
