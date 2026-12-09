import { useCallback } from 'react';
import { useLocation, useParams, Link } from 'react-router';
import { getMovieById } from '../services/movieApi';
import { useRequest } from '../hooks/useRequest';
import MovieProfile from '../components/MovieProfile';
import RequestState from '../components/RequestState';

export default function MovieDetails({ savedIds, onToggle }: { savedIds: number[]; onToggle: (id: number) => void }) {
    const { id = '' } = useParams();
    const location = useLocation();
    const returnTo = location.state?.returnTo;
    const back = typeof returnTo === 'string' && (returnTo === '/' || returnTo.startsWith('/?')) ? returnTo : '/';
    const load = useCallback((signal: AbortSignal) => getMovieById(id, signal), [id]);
    const request = useRequest(`${id}:${location.key}`, load);

    const fromWatchlist = new URLSearchParams(back.split('?')[1] || '').get('view') === 'saved';
    const backLink = <Link className="fb-back" to={back} state={{ restoreCatalogue: true }}><span aria-hidden="true">←</span> {fromWatchlist ? 'Back to watchlist' : 'Back to movies'}</Link>;
    if (request.loading || request.error || !request.data) {
        return <div className="fb-detail">{backLink}
            <RequestState error={request.error} slow={request.slow} retry={request.retry} label="movie details" />
        </div>;
    }

    const movie = request.data;
    return (
        <div className="fb-detail">
            {backLink}
            <MovieProfile movie={movie} saved={savedIds.includes(movie.id)} onToggle={() => onToggle(movie.id)} />
        </div>
    );
}
