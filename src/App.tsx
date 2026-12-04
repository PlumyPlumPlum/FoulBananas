import { BrowserRouter, Routes, Route } from 'react-router';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import MovieDetails from './pages/MovieDetails';

function App() {
    return (
        <BrowserRouter>
            <Header />

            <main className="container py-4">
                <Routes>
                    <Route path="/" element={<Home />} />

                    <Route
                        path="/movies/:id"
                        element={<MovieDetails />}
                    />
                </Routes>
            </main>

            <Footer />
        </BrowserRouter>
    );
}

export default App;