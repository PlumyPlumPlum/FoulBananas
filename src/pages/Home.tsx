import { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigationType, useSearchParams } from 'react-router';
import { getCachedMovies, invalidateCatalogue } from '../services/movieApi';
import { getCataloguePosition } from '../utils/cataloguePosition';
import { useRequest } from '../hooks/useRequest';
import { filterMovies, selectFeatured, SORT_OPTIONS } from '../utils/movies';
import MovieGrid from '../components/MovieGrid';
import FeaturedMovie from '../components/FeaturedMovie';
import RequestState from '../components/RequestState';

export default function Home({ savedIds, onToggle, onRemoveUnavailable }: { savedIds: number[]; onToggle: (id: number) => void; onRemoveUnavailable: (ids: number[]) => void }) {
    const request = useRequest('catalogue', getCachedMovies);
    const [params, setParams] = useSearchParams();
    const savedView = params.get('view') === 'saved';
    const search = params.get('q') ?? '';
    const genre = params.get('genre') ?? '';
    const sortParam = params.get('sort');
    const sort = SORT_OPTIONS.find(([value]) => value === sortParam)?.[0] ?? 'title';
    const returnTo = `/${params.size ? `?${params.toString()}` : ''}`;

    const location = useLocation();
    const navigationType = useNavigationType();
    const restoredKey = useRef('');
    const ready = !request.loading && !request.error;

    // Wait for the grid to render (including cached results) before scrolling.
    // History Back and the explicit Back to movies link both restore position.
    useEffect(() => {
        if (!ready || restoredKey.current === location.key) return;
        const shouldRestore = navigationType === 'POP' || location.state?.restoreCatalogue === true;
        const top = shouldRestore ? getCataloguePosition(returnTo) : undefined;
        if (top === undefined) {
            restoredKey.current = location.key;
            return;
        }
        const frame = window.requestAnimationFrame(() => {
            window.scrollTo(0, top);
            restoredKey.current = location.key;
        });
        return () => window.cancelAnimationFrame(frame);
    }, [ready, location.key, location.state, navigationType, returnTo]);

    function refreshCatalogue() {
        invalidateCatalogue();
        request.retry();
    }

    function updateFilter(name: string, value: string) {
        setParams(previous => {
            const next = new URLSearchParams(previous);
            if (value) next.set(name, value); else next.delete(name);
            return next;
        }, { replace: true });
    }

    function clearFilters() {
        setParams(savedView ? { view: 'saved' } : {}, { replace: true });
    }

    if (request.loading || request.error) return <RequestState error={request.error} slow={request.slow} retry={refreshCatalogue} />;
    const movies = request.data ?? [];
    const available = savedView ? movies.filter(movie => savedIds.includes(movie.id)) : movies;
    const unavailableIds = savedView ? savedIds.filter(id => !movies.some(movie => movie.id === id)) : [];
    const genres = [...new Map(available.map(movie => [String(movie.genreId), movie.genre]))].sort((a, b) => a[1].localeCompare(b[1]));
    const filtered = filterMovies(available, search, genre, sort);
    const featured = selectFeatured(movies);

    return (
        <div className={`fb-home ${savedView ? 'fb-watchlist' : ''}`}>
            <div className="fb-intro">
                <p className="fb-kicker">{savedView ? 'Your personal collection' : 'Movie discovery & critic reviews'}</p>
                <h1>{savedView ? 'Your watchlist.' : 'Find something worth watching.'}</h1>
                <p>{savedView ? 'Keep the films you want to watch next, right here. Saved in this browser.' : 'Explore the catalogue, compare critic and audience scores, and discover your next favourite.'}</p>
                {savedView && <Link to="/" className="fb-secondary fb-discover-link">Browse movies <span aria-hidden="true">→</span></Link>}
            </div>
            {!savedView && featured && <FeaturedMovie movie={featured} saved={savedIds.includes(featured.id)}
                onToggle={() => onToggle(featured.id)} returnTo={returnTo} />}
            <section className="fb-catalogue" aria-labelledby="catalogue-heading">
                <div className="fb-section-heading">
                    <div><h2 id="catalogue-heading">{savedView ? 'Saved movies' : 'Explore movies'}</h2></div>
                    <div className="fb-catalogue-tools">
                        <p className="fb-result-count" aria-live="polite">{filtered.length} of {available.length} {available.length === 1 ? 'film' : 'films'}</p>
                        <button type="button" className="fb-refresh" onClick={refreshCatalogue} title="Retrieve the latest catalogue from the API">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.1 6.4M20 4v7h-7"/></svg> Refresh
                        </button>
                    </div>
                </div>
                {unavailableIds.length > 0 && <div className="fb-unavailable" role="status">
                    <span>{unavailableIds.length} saved {unavailableIds.length === 1 ? 'title is' : 'titles are'} no longer in the catalogue.</span>
                    <button type="button" className="fb-secondary" onClick={() => onRemoveUnavailable(unavailableIds)}>Remove unavailable</button>
                </div>}
                <div className="fb-filters" role="search" aria-label="Filter movies">
                    <div className="fb-field fb-search-field">
                        <label htmlFor="movie-search">Search</label>
                        <div className="fb-search-input">
                            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>
                            <input id="movie-search" type="search" placeholder="Movie title or director" value={search} onChange={event => updateFilter('q', event.target.value)} />
                        </div>
                    </div>
                    <div className="fb-field"><label htmlFor="genre-filter">Genre</label>
                        <select id="genre-filter" value={genre} onChange={event => updateFilter('genre', event.target.value)}>
                            <option value="">All genres</option>
                            {genre && !genres.some(([id]) => id === genre) && <option value={genre}>Unavailable genre</option>}
                            {genres.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
                        </select>
                    </div>
                    <div className="fb-field"><label htmlFor="movie-sort">Sort by</label>
                        <select id="movie-sort" value={sort} onChange={event => updateFilter('sort', event.target.value)}>
                            {SORT_OPTIONS.map(([value, title]) => <option key={value} value={value}>{title}</option>)}
                        </select>
                    </div>
                    <button type="button" className="fb-text-button" onClick={clearFilters} disabled={!search && !genre && sort === 'title'}>Reset</button>
                </div>
                {filtered.length ? <MovieGrid movies={filtered} savedIds={savedIds} onToggle={onToggle} returnTo={returnTo} savedView={savedView} /> : (
                    <div className="fb-state"><h3>{!available.length ? savedView ? 'Your watchlist is empty' : 'No movies yet' : 'No matching movies'}</h3>
                        <p>{!available.length ? savedView ? 'Save a film from Discover to start your collection.' : 'Movies will appear here as they are added to the catalogue.' : 'Try a different title, director or genre.'}</p>
                        {available.length > 0 && <button type="button" className="fb-primary" onClick={clearFilters}>Clear filters</button>}
                        {!available.length && savedView && <Link className="fb-primary" to="/">Discover movies</Link>}
                    </div>
                )}
            </section>
        </div>
    );
}
