import type { Movie } from '../types/Movie';

export default function ScorePair({ movie, compact = false }: { movie: Movie; compact?: boolean }) {
    const critic = movie.averageCriticRating;
    const audience = movie.audienceScore;
    return (
        <div className={`fb-scores ${compact ? 'fb-scores-compact' : ''}`}>
            <div className="fb-score fb-score-critic">
                <span className="fb-score-label"><span className="fb-score-mark" aria-hidden="true">★</span> {compact ? <>Critics<span className="visually-hidden"> average</span></> : 'Critic average'}</span>
                <div className="fb-score-value">{critic === null ? <span className="fb-unrated">Not rated</span> : <>{critic.toFixed(1)}<small>/5</small></>}</div>
                <span className="fb-score-caption">{movie.publishedReviewCount} {movie.publishedReviewCount === 1 ? 'review' : 'reviews'}</span>
            </div>
            <div className="fb-score">
                <span className="fb-score-label">{compact ? 'Audience' : 'Audience score'}</span>
                <div className="fb-score-value">{audience === null ? <span className="fb-unrated">Not rated</span> : <>{audience}<small>%</small></>}</div>
                <span className="fb-score-caption">{audience === null ? 'No score yet' : 'Audience rating'}</span>
            </div>
        </div>
    );
}
