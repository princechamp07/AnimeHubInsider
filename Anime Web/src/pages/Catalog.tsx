import { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDebounce } from '../hooks/useAnime';
import { useCombinedSearch } from '../hooks/useCombinedSearch';
import { getAnimeTitle, getAnimeImage } from '../services/anilistApi';
import { getAnimaHDImageUrl } from '../services/animahdApi';
import { createAnimeDetailUrl } from '../utils/slugUtils';
import SEOHead from '../components/SEOHead';
import { generateWebsiteStructuredData } from '../utils/structuredData';

const Catalog = () => {
  const [urlSearchParams] = useSearchParams();
  const [selectedYear, setSelectedYear] = useState<string[]>([]);
  const [selectedSeason, setSelectedSeason] = useState<string[]>([]);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedFormat, setSelectedFormat] = useState<string[]>([]);
  const [selectedAiringStatus, setSelectedAiringStatus] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('popularity');
  const [showFilters, setShowFilters] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Get search query from URL
  const urlSearchQuery = urlSearchParams.get('search') || '';

  const { data: combinedData, loading, error, search } = useCombinedSearch();
  
  // Ref to track current search parameters to prevent duplicate calls
  const lastSearchRef = useRef<string>('');

  const years = ['2024', '2023', '2022', '2021', '2020', '2019', '2018', '2017'];
  const seasons = ['WINTER', 'SPRING', 'SUMMER', 'FALL'];
  const genres = ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mystery', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports', 'Supernatural', 'Thriller'];
  const formats = ['TV', 'MOVIE', 'OVA', 'ONA', 'SPECIAL'];
  const airingStatuses = ['RELEASING', 'FINISHED', 'NOT_YET_RELEASED'];

  // Debounce filter changes to prevent excessive API calls
  const debouncedFilters = useDebounce({
    year: selectedYear,
    season: selectedSeason,
    genres: selectedGenres,
    format: selectedFormat,
    airingStatus: selectedAiringStatus,
    sortBy
  }, 1000);

  // Memoize the search parameters to prevent unnecessary re-renders
  const searchFilters = useMemo(() => {
    const filters: {
      genre?: string;
      year?: number;
      status?: string;
      format?: string;
    } = {};
    
    if (debouncedFilters.genres.length > 0) {
      filters.genre = debouncedFilters.genres[0]; // AniList API typically accepts one genre
    }
    
    if (debouncedFilters.year.length > 0) {
      filters.year = parseInt(debouncedFilters.year[0]);
    }
    
    if (debouncedFilters.airingStatus.length > 0) {
      filters.status = debouncedFilters.airingStatus[0];
    }
    
    if (debouncedFilters.format.length > 0) {
      filters.format = debouncedFilters.format[0];
    }

    return filters;
  }, [debouncedFilters]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchFilters, urlSearchQuery]);

  // Single useEffect to handle search with debounced filters and pagination
  useEffect(() => {
    const performSearch = async () => {
      const hasFilters = Object.keys(searchFilters).length > 0;
      const searchTerm = urlSearchQuery || undefined;
      
      // Create a unique key for the current search parameters
      const searchKey = JSON.stringify({
        searchTerm,
        currentPage,
        itemsPerPage,
        searchFilters
      });
      
      // Prevent duplicate searches
      if (lastSearchRef.current === searchKey) {
        return;
      }
      
      lastSearchRef.current = searchKey;
      
      if (hasFilters || searchTerm) {
        // Use search when filters are applied or there's a search term
        await search(searchTerm, currentPage, itemsPerPage, searchFilters);
      } else {
        // Use search with undefined to get popular anime when no filters are applied
        await search(undefined, currentPage, itemsPerPage, {});
      }
    };

    performSearch();
  }, [searchFilters, urlSearchQuery, currentPage, itemsPerPage]);

  // Get anime data from API
  const anilistAnime = combinedData?.anilistResults?.Page?.media || [];
  const hindiAnime = combinedData?.hindiResults || [];
  const animeList = anilistAnime;

  const handleFilterChange = (filterType: string, value: string, isChecked: boolean) => {
    const setters = {
      year: setSelectedYear,
      season: setSelectedSeason,
      genres: setSelectedGenres,
      format: setSelectedFormat,
      airingStatus: setSelectedAiringStatus
    };

    const setter = setters[filterType as keyof typeof setters];
    if (setter) {
      setter((prev: string[]) => {
        if (isChecked) {
          return [...prev, value];
        } else {
          return prev.filter((item: string) => item !== value);
        }
      });
    }
  };

  // Use API-filtered results directly instead of client-side filtering
  const filteredAnime = animeList;



  const FilterSection = ({ title, items, selectedItems, filterType }: {
    title: string;
    items: string[];
    selectedItems: string[];
    filterType: string;
  }) => {
    const [isExpanded, setIsExpanded] = useState(true);

    return (
      <div className="mb-6">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center justify-between w-full text-left text-white font-medium mb-3"
        >
          {title}
          <svg
            className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        {isExpanded && (
          <div className="space-y-2">
            {items.map(item => (
              <label key={item} className="flex items-center text-gray-300 hover:text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedItems.includes(item)}
                  onChange={(e) => handleFilterChange(filterType, item, e.target.checked)}
                  className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-600 bg-gray-700 rounded"
                />
                {item}
              </label>
            ))}
          </div>
        )}
      </div>
    );
  };

  // SEO data
  const searchQuery = urlSearchQuery;
  const hasFilters = selectedGenres.length > 0 || selectedYear.length > 0 || selectedFormat.length > 0;
  
  const pageTitle = searchQuery 
    ? `Search Results for "${searchQuery}" - Anime Catalog`
    : hasFilters 
    ? "Filtered Anime Catalog - Discover Anime"
    : "Anime Catalog - Browse All Anime Series & Movies";
    
  const pageDescription = searchQuery
    ? `Search results for "${searchQuery}". Discover anime series and movies matching your search on AnimeHub.`
    : hasFilters
    ? "Browse filtered anime content. Find anime by genre, year, format, and more on AnimeHub."
    : "Browse our complete anime catalog. Discover thousands of anime series and movies, filter by genre, year, and format to find your next favorite anime.";
    
  const pageKeywords = `anime catalog, browse anime, ${searchQuery ? `${searchQuery}, ` : ''}anime search, anime database, anime series, anime movies, ${selectedGenres.join(', ')}, anime streaming`;
  
  // Structured data
  const websiteStructuredData = generateWebsiteStructuredData();

  return (
    <div className="min-h-screen bg-gray-900 pt-20">
      <SEOHead
        title={pageTitle}
        description={pageDescription}
        keywords={pageKeywords}
        canonical="/catalog"
        type="website"
        structuredData={[websiteStructuredData]}
      />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">Catalog</h1>
        </div>

        <div className="flex gap-8">
          {/* Sidebar Filters */}
          <div className={`${showFilters ? 'block' : 'hidden'} lg:block w-64 flex-shrink-0`}>
            <div className="bg-gray-800 rounded-lg p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-white">Filters</h2>
                <button
                  onClick={() => setShowFilters(false)}
                  className="lg:hidden text-gray-400 hover:text-white"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <FilterSection
                title="Year"
                items={years}
                selectedItems={selectedYear}
                filterType="year"
              />

              <FilterSection
                title="Season"
                items={seasons}
                selectedItems={selectedSeason}
                filterType="season"
              />

              <FilterSection
                title="Genres"
                items={genres}
                selectedItems={selectedGenres}
                filterType="genres"
              />



              <FilterSection
                title="Format"
                items={formats}
                selectedItems={selectedFormat}
                filterType="format"
              />

              <FilterSection
                title="Airing Status"
                items={airingStatuses}
                selectedItems={selectedAiringStatus}
                filterType="airingStatus"
              />

              <button className="w-full text-blue-400 hover:text-blue-300 text-sm mt-4">
                View All →
              </button>
          </div>
        </div>

         {/* Main Content */}
          <div className="flex-1">
            {/* Header with Sort */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Catalog</h2>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setShowFilters(true)}
                  className="lg:hidden bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
                >
                  Filters
                </button>
                <div className="flex items-center gap-2">
                  <span className="text-gray-400 text-sm">Sort By</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="popularity">Popularity</option>
                    <option value="rating">Rating</option>
                    <option value="year">Year</option>
                    <option value="title">Title</option>
                  </select>
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Search Results Header */}
            {urlSearchQuery && (
              <h3 className="text-white text-xl font-semibold mb-3">Search Results</h3>
            )}

            {/* Anime Grid */}
            {loading ? (
              <div className="flex justify-center items-center py-20">
                <div className="text-white text-lg">Loading anime...</div>
              </div>
            ) : error ? (
              <div className="flex justify-center items-center py-20">
                <div className="text-red-500 text-lg">Error: {error}</div>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Hindi Anime Results */}
                {hindiAnime.length > 0 && (
                  <div>
                    <h3 className="text-white text-lg font-semibold mb-4">Hindi Dubbed Anime</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                      {hindiAnime.map(anime => (
                        <Link key={`hindi-${anime._id}`} to={`/hindi-anime/${anime.url}`} className="group cursor-pointer">
                          <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-gray-800">
                            <img
                              src={getAnimaHDImageUrl(anime.poster)}
                              alt={anime.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjI2NyIgdmlld0JveD0iMCAwIDIwMCAyNjciIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjY3IiBmaWxsPSIjMzc0MTUxIi8+CjxwYXRoIGQ9Ik0xMDAgMTMzLjVDMTI3LjYxNCAxMzMuNSAxNTAgMTExLjExNCAxNTAgODMuNUMxNTAgNTUuODg2IDEyNy42MTQgMzMuNSAxMDAgMzMuNUM3Mi4zODU4IDMzLjUgNTAgNTUuODg2IDUwIDgzLjVDNTAgMTExLjExNCA3Mi4zODU4IDEzMy41IDEwMCAxMzMuNVoiIHN0cm9rZT0iIzZCNzI4MCIgc3Ryb2tlLXdpZHRoPSI0IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4KPHBhdGggZD0iTTEwMCAxNjcuNUMxMTYuNTY5IDE2Ny41IDEzMCAxNTQuMDY5IDEzMCAxMzcuNUMxMzAgMTIwLjkzMSAxMTYuNTY5IDEwNy41IDEwMCAxMDcuNUM4My40MzE1IDEwNy41IDcwIDEyMC45MzEgNzAgMTM3LjVDNzAgMTU0LjA2OSA4My40MzE1IDE2Ny41IDEwMCAxNjcuNVoiIHN0cm9rZT0iIzZCNzI4MCIgc3Ryb2tlLXdpZHRoPSI0IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4KPC9zdmc+Cg==';
                              }}
                            />
                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-opacity duration-300" />
                            <div className="absolute top-2 right-2">
                              <span className="bg-orange-600 text-white text-xs px-2 py-1 rounded">Hindi</span>
                            </div>
                          </div>
                          <div className="mt-2">
                            <h3 className="text-white text-sm font-medium line-clamp-2 mb-1">{anime.title}</h3>
                            <p className="text-gray-400 text-xs">{anime.releaseYear || 'Unknown'} • {anime.episodes} episodes</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* AniList Results */}
                {filteredAnime.length > 0 && (
                  <div>
                    {hindiAnime.length > 0 && <h3 className="text-white text-lg font-semibold mb-4">Japanese Anime</h3>}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                      {filteredAnime.map(anime => (
                        <Link key={anime.id} to={createAnimeDetailUrl(getAnimeTitle(anime), anime.id)} className="group cursor-pointer">
                          <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-gray-800">
                            <img
                              src={getAnimeImage(anime)}
                              alt={getAnimeTitle(anime)}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjI2NyIgdmlld0JveD0iMCAwIDIwMCAyNjciIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjY3IiBmaWxsPSIjMzc0MTUxIi8+CjxwYXRoIGQ9Ik0xMDAgMTMzLjVDMTI3LjYxNCAxMzMuNSAxNTAgMTExLjExNCAxNTAgODMuNUMxNTAgNTUuODg2IDEyNy42MTQgMzMuNSAxMDAgMzMuNUM3Mi4zODU4IDMzLjUgNTAgNTUuODg2IDUwIDgzLjVDNTAgMTExLjExNCA3Mi4zODU4IDEzMy41IDEwMCAxMzMuNVoiIHN0cm9rZT0iIzZCNzI4MCIgc3Ryb2tlLXdpZHRoPSI0IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4KPHBhdGggZD0iTTEwMCAxNjcuNUMxMTYuNTY5IDE2Ny41IDEzMCAxNTQuMDY5IDEzMCAxMzcuNUMxMzAgMTIwLjkzMSAxMTYuNTY5IDEwNy41IDEwMCAxMDcuNUM4My40MzE1IDEwNy41IDcwIDEyMC45MzEgNzAgMTM3LjVDNzAgMTU0LjA2OSA4My40MzE1IDE2Ny41IDEwMCAxNjcuNVoiIHN0cm9rZT0iIzZCNzI4MCIgc3Ryb2tlLXdpZHRoPSI0IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4KPC9zdmc+Cg==';
                              }}
                            />
                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-opacity duration-300" />
                          </div>
                          <div className="mt-2">
                            <h3 className="text-white text-sm font-medium line-clamp-2 mb-1">{getAnimeTitle(anime)}</h3>
                            <p className="text-gray-400 text-xs">{anime.startDate?.year || 'Unknown'} • {anime.format || 'Unknown'}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* No Results */}
                {filteredAnime.length === 0 && hindiAnime.length === 0 && (
                  <div className="flex justify-center items-center py-20">
                    <div className="text-gray-400 text-lg">No anime found matching your criteria.</div>
                  </div>
                )}
              </div>
            )}

            {/* Pagination */}
            {combinedData?.anilistResults?.Page?.pageInfo && (
              <div className="flex items-center justify-center gap-2 mt-8">
                {/* Previous Button */}
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-2 rounded-lg bg-gray-800 text-white hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  ←
                </button>

                {/* Page Numbers */}
                {(() => {
                  const totalPages = combinedData.anilistResults.Page.pageInfo.lastPage;
                  const pages = [];
                  const maxVisiblePages = 5;
                  
                  let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
                   const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
                   
                   if (endPage - startPage + 1 < maxVisiblePages) {
                     startPage = Math.max(1, endPage - maxVisiblePages + 1);
                   }

                  // First page
                  if (startPage > 1) {
                    pages.push(
                      <button
                        key={1}
                        onClick={() => setCurrentPage(1)}
                        className="px-3 py-2 rounded-lg bg-gray-800 text-white hover:bg-gray-700 transition-colors"
                      >
                        1
                      </button>
                    );
                    if (startPage > 2) {
                      pages.push(<span key="ellipsis1" className="text-gray-400">...</span>);
                    }
                  }

                  // Visible pages
                  for (let i = startPage; i <= endPage; i++) {
                    pages.push(
                      <button
                        key={i}
                        onClick={() => setCurrentPage(i)}
                        className={`px-3 py-2 rounded-lg transition-colors ${
                          i === currentPage
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-800 text-white hover:bg-gray-700'
                        }`}
                      >
                        {i}
                      </button>
                    );
                  }

                  // Last page
                  if (endPage < totalPages) {
                    if (endPage < totalPages - 1) {
                      pages.push(<span key="ellipsis2" className="text-gray-400">...</span>);
                    }
                    pages.push(
                      <button
                        key={totalPages}
                        onClick={() => setCurrentPage(totalPages)}
                        className="px-3 py-2 rounded-lg bg-gray-800 text-white hover:bg-gray-700 transition-colors"
                      >
                        {totalPages}
                      </button>
                    );
                  }

                  return pages;
                })()}

                {/* Next Button */}
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, combinedData?.anilistResults?.Page?.pageInfo?.lastPage || 1))}
                  disabled={currentPage === (combinedData?.anilistResults?.Page?.pageInfo?.lastPage || 1)}
                  className="px-3 py-2 rounded-lg bg-gray-800 text-white hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  →
                </button>

                {/* Page Info */}
                <div className="ml-4 text-gray-400 text-sm">
                  Page {currentPage} of {combinedData?.anilistResults?.Page?.pageInfo?.lastPage || 1} ({combinedData?.anilistResults?.Page?.pageInfo?.total || 0} total)
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Catalog;