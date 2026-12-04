export default function Footer() {
    return (
        <footer className="fb-footer">
            <div className="container py-4">
                <div className="fw-bold text-light">
                    FOUL BANANAS
                </div>

                <p className="small mt-2 mb-2">
                    Discover something worth watching.
                </p>

                <small>
                    &copy; {new Date().getFullYear()} Foul Bananas
                </small>
            </div>
        </footer>
    );
}