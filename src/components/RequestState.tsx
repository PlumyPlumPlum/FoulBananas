export default function RequestState({ error, slow, retry, label = 'movies' }: {
    error?: string; slow: boolean; retry: () => void; label?: string;
}) {
    if (error) {
        return <section className="fb-state" role="alert">
            <p className="fb-kicker">{error === 'Movie not found.' ? 'Unavailable film' : 'Connection interrupted'}</p>
            <h1>{error === 'Movie not found.' ? 'Movie not found' : `Unable to load ${label}`}</h1>
            <p>{error}</p>
            {error !== 'Movie not found.' && <button className="fb-primary" onClick={retry}>Try again</button>}
        </section>;
    }
    return <section className="fb-state" role="status" aria-live="polite">
        <span className="fb-spinner" aria-hidden="true" />
        <h1>Loading {label}…</h1>
        <p>{slow ? 'The database may be starting up. This can take a little longer after inactivity.' : 'Retrieving the latest information from the movie catalogue.'}</p>
    </section>;
}
