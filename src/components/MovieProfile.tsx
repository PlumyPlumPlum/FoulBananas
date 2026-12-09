import type { MovieDetail } from '../types/Movie';
import { formatDate, formatRuntime } from '../utils/movies';
import Poster from './Poster';
import ScorePair from './ScorePair';
import SaveButton from './SaveButton';

export default function MovieProfile({ movie, saved, onToggle }: {
    movie: MovieDetail; saved: boolean; onToggle: () => void;
}) {
    return (
        <>
            <section className="fb-detail-hero" aria-labelledby="movie-title">
                {movie.posterUrl && <img className="fb-spotlight-backdrop" src={movie.posterUrl} alt="" aria-hidden="true" decoding="async" />}
                <div className="fb-detail-poster"><Poster title={movie.title} url={movie.posterUrl} eager /></div>
                <div className="fb-detail-copy">
                    <p className="fb-kicker">Film profile</p>
                    <h1 id="movie-title">{movie.title}</h1>
                    <p className="fb-spotlight-meta">{movie.releaseDate.slice(0, 4)} · {movie.genre} · {movie.contentRating} · {formatRuntime(movie.runtimeMinutes)}</p>
                    <p className="fb-directed">Directed by <strong>{movie.director}</strong></p>
                    <ScorePair movie={movie} />
                    <SaveButton title={movie.title} saved={saved} onToggle={onToggle} />
                </div>
            </section>
            <div className="fb-detail-body">
                <section aria-labelledby="synopsis-heading">
                    <h2 id="synopsis-heading">Synopsis</h2>
                    <p className="fb-synopsis">{movie.synopsis || 'No synopsis available.'}</p>
                </section>
                <aside className="fb-facts" aria-labelledby="facts-heading">
                    <h2 id="facts-heading">Film information</h2>
                    <dl>
                        <div><dt>Director</dt><dd>{movie.director}</dd></div>
                        <div><dt>Release date</dt><dd>{formatDate(movie.releaseDate) || 'Unknown'}</dd></div>
                        <div><dt>Genre</dt><dd>{movie.genre}</dd></div>
                        <div><dt>Content rating</dt><dd>{movie.contentRating}</dd></div>
                        <div><dt>Runtime</dt><dd>{formatRuntime(movie.runtimeMinutes)}</dd></div>
                    </dl>
                    <small>Movie ID: {movie.id}</small>
                </aside>
            </div>
            <section className="fb-reviews" aria-labelledby="reviews-heading">
                <div className="fb-section-heading"><div><h2 id="reviews-heading">Critic reviews</h2></div><p className="fb-result-count">{movie.reviews.length} published</p></div>
                {movie.reviews.length === 0 ? <div className="fb-state"><h3>No published critic reviews yet</h3><p>Check back when a critic publishes a review.</p></div> : (
                    <div className="fb-review-grid">
                        {movie.reviews.map(review => <article className="fb-review" key={review.id}>
                            <header><div><p className="fb-review-label">Published review</p><h3>{review.reviewerName?.trim() || 'Critic'}</h3>
                                {formatDate(review.publishedDate) && <time dateTime={review.publishedDate?.slice(0, 10)}>{formatDate(review.publishedDate)}</time>}</div>
                                <span className="fb-review-score">{review.rating}<small>/5</small></span>
                            </header>
                            <p>{review.description}</p>
                        </article>)}
                    </div>
                )}
            </section>
        </>
    );
}
