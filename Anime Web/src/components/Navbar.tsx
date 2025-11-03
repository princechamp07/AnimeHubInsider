import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useHindiAnimeSearch } from '../hooks/useAnimaHD';
import { useDebounce } from '../hooks/useAnime';
import { getAnimaHDImageUrl } from '../services/animahdApi';
import type { AnimaHDAnime } from '../services/animahdApi';

const Navbar = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const searchRef = useRef<HTMLDivElement>(null);
  const { data: searchData, loading: searchLoading, search, reset } = useHindiAnimeSearch();
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'Movies', path: '/movies' },
    { name: 'TV Shows', path: '/tv-shows' },
    { name: 'Catalog', path: '/catalog' },
    { name: 'Hindi Anime', path: '/hindi-anime' },
    { name: 'Collections', path: '/collections' },
    { name: 'Download', path: '/download' }
  ];

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  // Perform search when debounced query changes
  useEffect(() => {
    if (debouncedSearchQuery.trim() && isSearchOpen) {
      search(debouncedSearchQuery);
      setShowResults(true);
    } else {
      reset();
      setShowResults(false);
    }
  }, [debouncedSearchQuery, search, reset, isSearchOpen]);

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Navigate to catalog with search query
      navigate(`/catalog?search=${encodeURIComponent(searchQuery)}`);
      setIsSearchOpen(false);
      setShowResults(false);
      setSearchQuery('');
      reset();
    }
  };

  const createHindiAnimeDetailUrl = (anime: { url?: string; movieId?: string; title: string }) => {
    if (anime.url) {
      const slug = anime.url.split('/').pop() || anime.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      return `/hindi-anime/${slug}`;
    }
    if (anime.movieId) {
      return `/hindi-anime/${anime.movieId}`;
    }
    return `/hindi-anime/${anime.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  };

  const handleAnimeClick = (anime: AnimaHDAnime) => {
    navigate(createHindiAnimeDetailUrl(anime));
    setIsSearchOpen(false);
    setShowResults(false);
    setSearchQuery('');
    reset();
  };



  const searchResults = searchData || [];
  const hasAnyResults = searchResults.length > 0;

  return (
    <nav className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <span className="text-2xl font-bold text-white">AnimeHubInsider</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive(item.path)
                      ? 'bg-gray-800 text-white'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Search and Auth - Desktop */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Search */}
            <div className="relative" ref={searchRef}>
              {isSearchOpen ? (
                <div>
                  <form onSubmit={handleSearch} className="flex items-center">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search anime..."
                      className="w-64 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      autoFocus
                      onBlur={(e) => {
                        // Delay to allow clicking on search results
                        setTimeout(() => {
                          if (!searchQuery && !e.relatedTarget?.closest('[data-search-results]')) {
                            setIsSearchOpen(false);
                          }
                        }, 150);
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setIsSearchOpen(false);
                        setShowResults(false);
                        setSearchQuery('');
                        reset();
                      }}
                      className="ml-2 text-gray-400 hover:text-white"
                    >
                      ✕
                    </button>
                  </form>
                  
                  {/* Search Results Dropdown */}
                  {showResults && hasAnyResults && (
                    <div 
                      data-search-results
                      className="absolute top-full left-0 right-0 mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-lg max-h-96 overflow-y-auto z-50"
                    >


                      {/* Hindi Anime Results Section */}
                      {searchResults.length > 0 && (
                        <div>
                          <div className="px-3 pt-3 text-gray-400 text-xs uppercase tracking-wide">Hindi Anime</div>
                          {searchResults.map((anime: AnimaHDAnime) => (
                        <div
                          key={anime._id}
                          onClick={() => handleAnimeClick(anime)}
                          className="flex items-center p-3 hover:bg-gray-700 cursor-pointer border-b border-gray-700 last:border-b-0"
                        >
                          <img
                            src={getAnimaHDImageUrl(anime.poster)}
                            alt={anime.title}
                            className="w-12 h-16 object-cover rounded mr-3"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="text-white font-medium truncate">
                              {anime.title}
                            </h4>
                            <p className="text-gray-400 text-sm">
                              {anime.season} • {anime.language}
                            </p>
                            {anime.rating && (
                              <p className="text-blue-400 text-sm">
                                ★ {anime.rating}/10
                              </p>
                            )}
                          </div>
                        </div>
                          ))}
                        </div>
                      )}
                      
                      {/* View All Results */}
                      <div
                        onClick={() => handleSearch({ preventDefault: () => {} } as React.FormEvent)}
                        className="p-3 text-center text-blue-400 hover:bg-gray-700 cursor-pointer border-t border-gray-700"
                      >
                        View all results for "{searchQuery}"
                      </div>
                    </div>
                  )}
                  
                  {/* Loading State */}
                  {showResults && searchLoading && (
                    <div 
                      data-search-results
                      className="absolute top-full left-0 right-0 mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-lg p-4 z-50"
                    >
                      <div className="flex items-center justify-center text-gray-400">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500 mr-2"></div>
                        Searching...
                      </div>
                    </div>
                  )}
                  
                  {/* No Results */}
                  {showResults && !searchLoading && !hasAnyResults && searchQuery.trim() && (
                    <div 
                      data-search-results
                      className="absolute top-full left-0 right-0 mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-lg p-4 z-50"
                    >
                      <div className="text-center text-gray-400">
                        No anime found for "{searchQuery}"
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => setIsSearchOpen(true)}
                  className="p-2 text-gray-400 hover:text-white transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </button>
              )}
            </div>

            {/* Auth Buttons */}
            <div className="flex items-center space-x-2">
              <Link
                to="/login"
                className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Log In
              </Link>
              <Link
                to="/signup"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Get Started
              </Link>
            </div>
          </div>

          {/* Mobile controls */}
          <div className="md:hidden flex items-center space-x-2">
            {/* Mobile Search Button */}
            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="p-2 text-gray-400 hover:text-white transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
            
            {/* Mobile menu button */}
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-gray-400 hover:text-white p-2"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Search */}
      {isSearchOpen && (
        <div className="md:hidden bg-gray-800 border-t border-gray-700">
          <div className="px-4 py-3">
            <form onSubmit={handleSearch} className="flex items-center">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search anime..."
                className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
              <button
                type="submit"
                className="ml-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsSearchOpen(false);
                  setShowResults(false);
                  setSearchQuery('');
                  reset();
                }}
                className="ml-2 p-2 text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </form>
            
            {/* Mobile Search Results */}
            {showResults && searchResults.length > 0 && (
              <div className="mt-3 bg-gray-700 rounded-lg max-h-64 overflow-y-auto">
                {searchResults.map((anime: AnimaHDAnime) => (
                  <div
                    key={anime._id}
                    onClick={() => handleAnimeClick(anime)}
                    className="flex items-center p-3 hover:bg-gray-600 cursor-pointer border-b border-gray-600 last:border-b-0"
                  >
                    <img
                      src={getAnimaHDImageUrl(anime.poster)}
                      alt={anime.title}
                      className="w-10 h-14 object-cover rounded mr-3"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-white font-medium truncate text-sm">
                        {anime.title}
                      </h4>
                      <p className="text-gray-400 text-xs">
                        {anime.season} • {anime.language}
                      </p>
                      {anime.rating && (
                        <p className="text-blue-400 text-xs">
                          ★ {anime.rating}/10
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {/* Mobile Loading State */}
            {showResults && searchLoading && (
              <div className="mt-3 bg-gray-700 rounded-lg p-4">
                <div className="flex items-center justify-center text-gray-400">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500 mr-2"></div>
                  Searching...
                </div>
              </div>
            )}
            
            {/* Mobile No Results */}
            {showResults && !searchLoading && searchResults.length === 0 && searchQuery.trim() && (
              <div className="mt-3 bg-gray-700 rounded-lg p-4">
                <div className="text-center text-gray-400 text-sm">
                  No anime found for "{searchQuery}"
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Navigation */}
      {isMobileMenuOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-gray-800 border-t border-gray-700">
            {navItems.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                  isActive(item.path)
                    ? 'bg-gray-700 text-white'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
              >
                {item.name}
              </Link>
            ))}
            
            {/* Mobile Auth Buttons */}
            <div className="pt-4 border-t border-gray-700 mt-4">
              <Link
                to="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
              >
                Log In
              </Link>
              <Link
                to="/signup"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 mt-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-base font-medium transition-colors text-center"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;