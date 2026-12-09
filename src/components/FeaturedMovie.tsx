import { Link } from 'react-router';
import type { Movie } from '../types/Movie';
import Poster from './Poster';
import ScorePair from './ScorePair';
import SaveButton from './SaveButton';
import { formatRuntime } from '../utils/movies';
import { rememberCataloguePosition } from '../utils/cataloguePosition';

export default function FeaturedMovie({ movie, saved, onToggle, returnTo }: {
    movie: Movie; saved: boolean; onToggle: () => void; returnTo: string;
}) {
    return (
        <section className="fb-spotlight" aria-labelledby="spotlight-title">
            {movie.posterUrl && <img className="fb-spotlight-backdrop" src={movie.posterUrl} alt="" aria-hidden="true" decoding="async" />}
            <div className="fb-spotlight-copy">
                <p className="fb-kicker"><span className="fb-dot" /> Featured film</p>
                <h2 id="spotlight-title">{movie.title}</h2>
                <p className="fb-spotlight-meta">{movie.releaseDate.slice(0, 4)} <span>·</span> {movie.genre} <span>·</span> {movie.contentRating} <span>·</span> {formatRuntime(movie.runtimeMinutes)}</p>
                <p className="fb-muted">Directed by {movie.director}</p>
                <ScorePair movie={movie} />
                <div className="fb-actions">
                    <Link className="fb-primary" to={`/movies/${movie.id}`} state={{ returnTo }} onClick={() => rememberCataloguePosition(returnTo, window.scrollY)}>Explore movie <span aria-hidden="true">→</span></Link>
                    <SaveButton title={movie.title} saved={saved} onToggle={onToggle} />
                </div>
            </div>
            <div className="fb-spotlight-poster"><Poster title={movie.title} url={movie.posterUrl} eager /></div>
        </section>
    );
}
