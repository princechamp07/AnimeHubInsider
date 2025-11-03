import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { getPopularTVShows, getTVGenres, searchTVShows, getTMDBImageUrl } from '../services/tmdbApi';
import { createTVShowDetailUrl } from '../utils/slugUtils';
import type { TVShow, Genre, TMDBResponse } from '../services/tmdbApi';
import { generateWebsiteStructuredData } from '../utils/structuredData';

const TVShows: React.FC = () => {
  const navigate = useNavigate();
  const [tvShows, setTvShows] = useState<TVShow[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<string | null>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // Fetch genres on component mount
  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const genresData = await getTVGenres();
        setGenres(genresData.genres);
      } catch (err) {
        console.error('Error fetching genres:', err);
      }
    };
    fetchGenres();
  }, []);

  // Fetch TV shows (either popular or search results)
  const fetchTVShows = async (page: number = 1, query: string = '') => {
    try {
      setLoading(true);
      setError(null);
      
      let response: TMDBResponse<TVShow>;
      if (query.trim()) {
        setIsSearching(true);
        response = await searchTVShows(query, page);
      } else {
        setIsSearching(false);
        response = await getPopularTVShows(page);
      }
      
      // Filter by genre if selected and not searching
      let filteredTVShows = response.results;
      if (selectedGenre && !query.trim()) {
        const genreId = genres.find(g => g.name === selectedGenre)?.id;
        if (genreId) {
          filteredTVShows = response.results.filter(tvShow => 
            tvShow.genre_ids.includes(genreId)
          );
        }
      }
      
      setTvShows(filteredTVShows);
      setTotalPages(response.total_pages);
      setCurrentPage(page);
    } catch (err) {
      setError('Failed to fetch TV shows. Please try again later.');
      console.error('Error fetching TV shows:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch TV shows when page or genre changes
  useEffect(() => {
    fetchTVShows(currentPage, searchQuery);
  }, [currentPage, selectedGenre, genres, searchQuery]);

  const handleGenreChange = (genre: string) => {
    setSelectedGenre(genre);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
    setSelectedGenre(''); // Clear genre filter when searching
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setCurrentPage(1);
    setIsSearching(false);
  };

  // Generate SEO data
  const pageTitle = selectedGenre 
    ? `${selectedGenre} TV Shows - AnimeHubInsider` 
    : 'Popular TV Shows - AnimeHubInsider';
  const pageDescription = selectedGenre
    ? `Discover the best ${selectedGenre.toLowerCase()} TV shows and series. Stream high-quality ${selectedGenre.toLowerCase()} television content on AnimeHubInsider.`
    : 'Discover popular TV shows and series from all genres. Stream high-quality television content, find your next binge-worthy series on AnimeHubInsider.';
  
  const websiteStructuredData = generateWebsiteStructuredData();

  return (
    <>
      <SEOHead
        title={pageTitle}
        description={pageDescription}
        keywords={`TV shows, ${selectedGenre ? selectedGenre.toLowerCase() + ' TV shows, ' : ''}television series, streaming shows, HD TV shows, watch TV shows online, series streaming, television, drama series, comedy series, TMDB`}
        image="/og-tvshows.jpg"
        url="/tv-shows"
        type="website"
        structuredData={[websiteStructuredData]}
        canonical="https://animehubinsider.com/tv-shows"
      />
      <div className="min-h-screen bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8 text-center">TV Shows</h1>
        
        {/* Search Input */}
        <div className="mb-8">
          <div className="max-w-md mx-auto">
            <div className="relative">
              <input
                type="text"
                placeholder="Search TV shows..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full px-4 py-3 pl-12 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              {searchQuery && (
                <button
                  onClick={handleClearSearch}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  <svg className="h-5 w-5 text-gray-400 hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>
        
        {/* Genre Filter - Hide when searching */}
        {!isSearching && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Filter by Genre</h2>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleGenreChange('')}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedGenre === ''
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                All
              </button>
            {genres.map((genre) => (
              <button
                key={genre.id}
                onClick={() => handleGenreChange(genre.name)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedGenre === genre.name
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {genre.name}
              </button>
            ))}
          </div>
        </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-900 border border-red-700 text-red-100 px-4 py-3 rounded mb-6">
            <p>Error: {error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        )}

        {/* TV Shows Grid */}
        {!loading && !error && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {tvShows.map((tvShow) => (
              <div
                key={tvShow.id}
                onClick={() => navigate(createTVShowDetailUrl(tvShow.name, tvShow.id))}
                className="bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
              >
                <div className="aspect-[3/4] relative">
                  <img
                    src={getTMDBImageUrl(tvShow.poster_path)}
                    alt={tvShow.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  {tvShow.vote_average > 0 && (
                    <div className="absolute top-2 right-2 bg-black bg-opacity-75 text-yellow-400 px-2 py-1 rounded text-sm font-bold">
                      {tvShow.vote_average.toFixed(1)}
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <h3 className="font-semibold text-sm mb-1 line-clamp-2">
                    {tvShow.name}
                  </h3>
                  <p className="text-gray-400 text-xs mb-1">
                    {tvShow.first_air_date ? new Date(tvShow.first_air_date).getFullYear() : 'Unknown Year'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* No Results */}
        {!loading && !error && tvShows.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">No TV shows found for the selected genre.</p>
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && tvShows.length > 0 && totalPages > 1 && (
          <div className="flex justify-center items-center mt-8 space-x-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-4 py-2 bg-gray-700 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600"
            >
              Previous
            </button>
            
            <span className="px-4 py-2 text-gray-300">
              Page {currentPage} of {totalPages}
            </span>
            
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-4 py-2 bg-gray-700 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
    </>
  );
};

export default TVShows;