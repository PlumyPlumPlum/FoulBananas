import { Link, useLocation } from 'react-router';

export default function Header({ savedCount, onNavigate }: { savedCount: number; onNavigate: () => void }) {
    const location = useLocation();
    const savedView = location.pathname === '/' && new URLSearchParams(location.search).get('view') === 'saved';
    return (
        <header className="fb-header">
            <div className="container fb-header-inner">
                <Link to="/" onClick={onNavigate} className="fb-brand" aria-label="Foul Bananas home">
                    <img src="/images/foulbananas-logo.png" alt="" className="fb-brand-logo" />
                    <span><span className="fb-brand-name">FOUL BANANAS</span>
                        <span className="fb-brand-tagline">THE GOOD. THE BAD. THE ROTTEN.</span></span>
                </Link>
                <nav className="fb-nav" aria-label="Main navigation">
                    <Link to="/" onClick={onNavigate} className={!savedView ? 'active' : ''} aria-current={!savedView && location.pathname === '/' ? 'page' : undefined}>Discover</Link>
                    <Link to="/?view=saved" onClick={onNavigate} className={savedView ? 'active' : ''} aria-current={savedView ? 'page' : undefined}>Watchlist <span className="fb-nav-count">{savedCount}</span></Link>
                </nav>
            </div>
        </header>
    );
}
