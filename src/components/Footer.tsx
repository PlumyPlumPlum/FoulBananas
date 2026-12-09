import { Link } from 'react-router';

export default function Footer() {
    return (
        <footer className="fb-footer">
            <div className="container fb-footer-inner">
                <div><Link to="/" className="fb-footer-brand">FOUL BANANAS</Link>
                    <p>Discover something worth watching.</p></div>
                <div className="fb-footer-meta"><span>Movie discovery &amp; critic reviews</span><span>Â© {new Date().getFullYear()} Foul Bananas</span></div>
            </div>
        </footer>
    );
}
