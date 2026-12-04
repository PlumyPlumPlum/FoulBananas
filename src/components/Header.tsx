import { Link } from 'react-router';

export default function Header() {
    return (
        <header className="fb-header">
            <div className="container py-3 d-flex
                            align-items-center
                            justify-content-between">

                <Link to="/" className="fb-brand">
                    <img
                        src="/images/foulbananas-logo.png"
                        alt=""
                        className="fb-brand-logo"
                    />

                    <div>
                        <div className="fb-brand-name">
                            FOUL BANANAS
                        </div>

                        <div className="fb-brand-tagline">
                            THE GOOD. THE BAD. THE ROTTEN.
                        </div>
                    </div>
                </Link>

                <nav>
                    <Link to="/">Discover</Link>
                </nav>

            </div>
        </header>
    );
}