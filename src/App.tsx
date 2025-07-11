import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';  // Alias BrowserRouter for clarity

import Home from './pages/Home.tsx';
import DetailPage from './pages/DetailPage.tsx';
import Layout from './layout.tsx';
import GenresPage from './pages/GenresPage.tsx';
import SearchPage from './pages/SearchPage.tsx';
import Ongoing from './pages/Ongoing.tsx';
import LatestEpisodes from './pages/LatestEpisodes.tsx';
import AnimeMovies from './pages/AnimeMovies.tsx';
import Popular from './pages/Popular.tsx';
import FavoritesPage from './pages/FavoritesPage.tsx';

// Admin Pages
import AdminPage from './pages/AdminPage.tsx'; // Import your admin page
import AdminLogin from './pages/AdminLogin.tsx'; // Import login page
import AllAnime from './pages/AllAnime.tsx';
import BlogPage from './pages/Blog.tsx';

function App() {

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout><Home /></Layout>} />
        <Route path="/watch/:title/:id" element={<Layout><DetailPage /></Layout>} />
        <Route path="/genres" element={<Layout><GenresPage /></Layout>} />
        <Route path="/search" element={<Layout><SearchPage /></Layout>} />
        <Route path="/ongoing" element={<Layout><Ongoing /></Layout>} />
        <Route path="/latest" element={<Layout><LatestEpisodes /></Layout>} />
        <Route path="/movies" element={<Layout><AnimeMovies /></Layout>} />
        <Route path="/popular" element={<Layout><Popular /></Layout>} />
        <Route path="/favorites" element={<Layout><FavoritesPage /></Layout>} />
        <Route path="/all" element={<Layout><AllAnime /></Layout>} />
        <Route path="/blog" element={<Layout><BlogPage /></Layout>} />
        <Route path="/blog/:slug" element={<Layout><BlogPage /></Layout>} />

        {/* Admin routes */}
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin" element={<Layout><AdminPage /></Layout>} />
      </Routes>
    </Router>
  );
}

export default App;
