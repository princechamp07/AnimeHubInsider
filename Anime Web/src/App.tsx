import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

import Home from './pages/Home'
import Catalog from './pages/Catalog'
import Movies from './pages/Movies'
import TVShows from './pages/TVShows'
import Collections from './pages/Collections'
import Profile from './pages/Profile'
import AnimeDetail from './pages/AnimeDetail'
import HindiAnimeDetail from './components/AnimeDetail'
import MovieTVDetail from './pages/MovieTVDetail'
import Watch from './pages/Watch'
import MovieWatch from './pages/MovieWatch'
import TVWatch from './pages/TVWatch'
import Download from './pages/Download'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Sitemap from './pages/Sitemap'
import HindiAnime from './pages/HindiAnime'
import Navbar from './components/Navbar';

function App() {
  return (
    <HelmetProvider>
      <Router>
        <div className="min-h-screen bg-gray-900">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/hindi-anime" element={<HindiAnime />} />
            <Route path="/movies" element={<Movies />} />
            <Route path="/tv-shows" element={<TVShows />} />
            <Route path="/collections" element={<Collections />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/anime/:slug" element={<AnimeDetail />} />
            <Route path="/hindi-anime/:slug" element={<HindiAnimeDetail />} />
            <Route path="/movie/:slug" element={<MovieTVDetail />} />
            <Route path="/tv/:slug" element={<MovieTVDetail />} />
            <Route path="/watch/:slug" element={<Watch />} />
            <Route path="/watch-movie/:id" element={<MovieWatch />} />
            <Route path="/watch-tv/:id/:season/:episode" element={<TVWatch />} />
            <Route path="/download" element={<Download />} />
            <Route path="/sitemap" element={<Sitemap />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
          </Routes>
        </div>
      </Router>
    </HelmetProvider>
  )
}

export default App
