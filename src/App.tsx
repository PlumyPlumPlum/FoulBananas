import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import MovieDetails from './pages/MovieDetails';
import { parseWatchlist, toggleSavedMovie, removeSavedMovies } from './utils/watchlist';
import { clearCataloguePosition } from './utils/cataloguePosition';
import './App.css';

const STORAGE_KEY = 'foulbananas-watchlist-v1';

function readWatchlist(): number[] {
    try { return parseWatchlist(localStorage.getItem(STORAGE_KEY)); }
    catch { /* Browsing still works if local storage is unavailable. */ }
    return [];
}

function Site() {
    const [savedIds, setSavedIds] = useState(readWatchlist);
    const [storageFailed, setStorageFailed] = useState(false);
    const location = useLocation();

    // Persist only visitor-initiated changes, not an initial storage fallback.
    function updateWatchlist(next: number[]) {
        setSavedIds(next);
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            setStorageFailed(false);
        } catch { setStorageFailed(true); }
    }
    function toggleMovie(id: number) {
        updateWatchlist(toggleSavedMovie(savedIds, id));
    }
    function removeUnavailable(ids: number[]) {
        updateWatchlist(removeSavedMovies(savedIds, ids));
    }

    // Search parameters should not jump the page to the top on each keystroke.
    const savedView = location.pathname === '/' && new URLSearchParams(location.search).get('view') === 'saved';
    useEffect(() => {
        const previous = window.history.scrollRestoration;
        window.history.scrollRestoration = 'manual';
        return () => { window.history.scrollRestoration = previous; };
    }, []);
    useEffect(() => { window.scrollTo(0, 0); }, [location.pathname, savedView]);
    // An explicit navigation via the header starts a new browsing journey.
    function resetCataloguePosition() {
        clearCataloguePosition();
        window.scrollTo(0, 0);
    }

    return <>
        <a className="fb-skip" href="#main-content">Skip to content</a>
        <Header savedCount={savedIds.length} onNavigate={resetCataloguePosition} />
        <main className="container fb-main" id="main-content" tabIndex={-1}>
            {storageFailed && <p className="fb-storage-note" role="status">Watchlist changes will last for this visit only because browser storage is unavailable.</p>}
            <Routes>
                <Route path="/" element={<Home savedIds={savedIds} onToggle={toggleMovie} onRemoveUnavailable={removeUnavailable} />} />
                <Route path="/movies/:id" element={<MovieDetails savedIds={savedIds} onToggle={toggleMovie} />} />
                <Route path="*" element={<section className="fb-state"><h1>Page not found</h1><Link className="fb-primary" to="/">Discover movies</Link></section>} />
            </Routes>
        </main>
        <Footer />
    </>;
}

export default function App() {
    return <BrowserRouter><Site /></BrowserRouter>;
}
