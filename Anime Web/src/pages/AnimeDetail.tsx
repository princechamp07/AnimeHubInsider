import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAnimeDetails } from '../hooks/useAnime';
import { useCollections } from '../hooks/useCollections';
import ChooseCollectionModal from '../components/ChooseCollectionModal';
import CollectionModal from '../components/CollectionModal';
import SEOHead from '../components/SEOHead';
import { getAnimeTitle, getAnimeImage, getAnimeBanner, formatAnimeDate, getAnimeStudio, formatAnimeStatus, formatAnimeFormat, getTrailerUrl, hasTrailer, formatPopularity, formatEpisodeCount, formatAverageScore } from '../services/anilistApi';
import type { AnimeItem } from '../services/collectionsService';
import { parseAnimeIdFromSlug, createWatchUrl, createAnimeDetailUrl } from '../utils/slugUtils';
import { generateAnimeStructuredData, generateWebsiteStructuredData } from '../utils/structuredData';

const AnimeDetail = () => {
  const { slug } = useParams();
  const [activeTab, setActiveTab] = useState('overview');
  const [showChooseCollectionModal, setShowChooseCollectionModal] = useState(false);
  const [showCreateCollectionModal, setShowCreateCollectionModal] = useState(false);

  // Extract anime ID from slug (supports both new slug format and old ID format for backward compatibility)
  const animeId = slug ? parseAnimeIdFromSlug(slug) : null;
  const { data: animeResponse, loading, error } = useAnimeDetails(animeId);
  
  // Collections functionality
  const {
    collections,
    createCollection,
    addAnimeToCollection,
  } = useCollections();

  // Helper function to check if anime is in any collection
  const isAnimeInAnyCollection = (animeId: number) => {
    return collections.some(collection => 
      collection.animeList.some(anime => anime.id === animeId)
    );
  };

  // Convert anime data to AnimeItem format
  const convertToAnimeItem = (animeData: typeof anime): AnimeItem => {
    if (!animeData) throw new Error('Anime data is required');
    return {
      id: animeData.id,
      title: getAnimeTitle(animeData),
      image: getAnimeImage(animeData),
      year: animeData.startDate?.year || undefined,
      format: animeData.format || undefined,
      score: animeData.averageScore || undefined,
    };
  };

  // Handle adding anime to collection
  const handleAddToCollection = () => {
    if (anime) {
      setShowChooseCollectionModal(true);
    }
  };

  // Handle collection selection
  const handleSelectCollection = (collectionId: string) => {
    if (anime) {
      const animeItem = convertToAnimeItem(anime);
      const success = addAnimeToCollection(parseInt(collectionId), animeItem);
      if (success) {
        // Could add a toast notification here
        console.log('Anime added to collection successfully');
      }
    }
  };

  // Handle creating new collection
  const handleCreateNewCollection = () => {
    setShowChooseCollectionModal(false);
    setShowCreateCollectionModal(true);
  };

  // Handle collection creation
  const handleCreateCollection = (collectionData: { title: string; description: string; isPrivate: boolean }) => {
    const newCollection = createCollection(collectionData);
    if (newCollection && anime) {
      const animeItem = convertToAnimeItem(anime);
      addAnimeToCollection(newCollection.id, animeItem);
      setShowCreateCollectionModal(false);
    }
  };
  
  // Extract anime data from response
  const anime = animeResponse?.Media;

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-xl">Loading anime details...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error || !anime) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-red-400 mb-4">
            {error || 'Anime not found'}
          </p>
          <button 
            onClick={() => window.history.back()}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'relations', label: 'Relations' },
    { id: 'characters', label: 'Characters' },
    { id: 'staff', label: 'Staff' },
    { id: 'reviews', label: 'Reviews' }
  ];



  // Generate structured data
  const animeStructuredData = generateAnimeStructuredData({
    id: anime.id,
    title: getAnimeTitle(anime),
    description: anime.description ? anime.description.replace(/<[^>]*>/g, '').substring(0, 300) : `Watch ${getAnimeTitle(anime)} on AnimeHubInsider`,
    image: getAnimeImage(anime),
    url: createAnimeDetailUrl(getAnimeTitle(anime), anime.id),
    datePublished: anime.startDate ? `${anime.startDate.year}-${String(anime.startDate.month || 1).padStart(2, '0')}-${String(anime.startDate.day || 1).padStart(2, '0')}` : undefined,
    genre: anime.genres || [],
    studio: getAnimeStudio(anime),
    episodes: anime.episodes || 0,
    year: anime.startDate?.year || undefined
  });

  const websiteStructuredData = generateWebsiteStructuredData();
  const combinedStructuredData = [animeStructuredData, websiteStructuredData];

  const pageTitle = `${getAnimeTitle(anime)} - AnimeHubInsider Anime`;
  const pageDescription = anime.description ? 
    anime.description.replace(/<[^>]*>/g, '').substring(0, 160) + '...' : 
    `Watch ${getAnimeTitle(anime)} on AnimeHubInsider. ${formatAnimeFormat(anime.format)} anime with ${formatEpisodeCount(anime.episodes)} episodes.`;
  const pageKeywords = `${getAnimeTitle(anime)}, anime, watch anime, ${anime.genres?.join(', ') || ''}, ${getAnimeStudio(anime)}`;

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <SEOHead
        title={pageTitle}
        description={pageDescription}
        keywords={pageKeywords}
        image={getAnimeImage(anime)}
        url={createAnimeDetailUrl(getAnimeTitle(anime), anime.id)}
        type="video.tv_show"
        structuredData={combinedStructuredData}
        canonical={`https://animehubinsider.com${createAnimeDetailUrl(getAnimeTitle(anime), anime.id)}`}
      />
      
      {/* Hero Section */}
      <div className="relative h-[calc(100vh-4rem)] overflow-hidden">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url(${getAnimeBanner(anime)})`,
          }}
        />
        
        {/* Floating Rocks Overlay - Responsive positioning */}
        <div className="absolute inset-0 hidden sm:block">
          <div className="absolute top-10 left-[5%] w-6 h-6 sm:w-8 sm:h-8 bg-gray-600 rounded-lg transform rotate-12 opacity-80"></div>
          <div className="absolute top-32 left-[15%] w-8 h-6 sm:w-12 sm:h-10 bg-gray-700 rounded-lg transform -rotate-6 opacity-70"></div>
          <div className="absolute top-20 right-[10%] w-6 h-6 sm:w-10 sm:h-8 bg-gray-500 rounded-lg transform rotate-45 opacity-60"></div>
          <div className="absolute top-40 right-[5%] w-4 h-4 sm:w-6 sm:h-6 bg-gray-600 rounded-lg transform -rotate-12 opacity-80"></div>
          <div className="absolute top-60 left-[25%] w-8 h-6 sm:w-14 sm:h-12 bg-gray-800 rounded-lg transform rotate-30 opacity-50"></div>
          <div className="absolute top-80 right-[20%] w-6 h-8 sm:w-8 sm:h-10 bg-gray-700 rounded-lg transform -rotate-45 opacity-70"></div>
          <div className="absolute top-16 left-[35%] w-4 h-6 sm:w-6 sm:h-8 bg-gray-600 rounded-lg transform rotate-60 opacity-60"></div>
          <div className="absolute top-50 right-[30%] w-6 h-4 sm:w-10 sm:h-6 bg-gray-500 rounded-lg transform -rotate-30 opacity-80"></div>
        </div>
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gray-900/30 to-gray-900"></div>
        
        {/* Content */}
        <div className="relative z-10 h-full flex items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 lg:gap-8">
              {/* Anime Poster */}
              <div className="flex-shrink-0">
                <img
                  src={getAnimeImage(anime)}
                  alt={getAnimeTitle(anime)}
                  className="w-40 h-60 sm:w-48 sm:h-72 lg:w-56 lg:h-84 xl:w-64 xl:h-96 object-cover rounded-lg shadow-2xl"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = 'https://via.placeholder.com/400x600/374151/9CA3AF?text=No+Image';
                  }}
                />
              </div>
              
              {/* Anime Info */}
              <div className="flex-1 text-center">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-3 sm:mb-4 text-white drop-shadow-lg">
                  {getAnimeTitle(anime)}
                </h1>
                
                {/* Rating */}
                <div className="flex items-center justify-center gap-2 mb-4 sm:mb-6">
                  <div className="flex items-center gap-1">
                    <svg className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span className="text-xl sm:text-2xl font-bold text-white">
                      {anime.averageScore ? (anime.averageScore / 10).toFixed(1) : 'N/A'}
                    </span>
                  </div>
                </div>
                
                {/* Action Buttons */}
                <div className="flex flex-wrap justify-center gap-2 mb-6 sm:mb-8 max-w-full">
                  <button className="flex items-center gap-1 sm:gap-2 bg-gray-800/80 hover:bg-gray-700/80 backdrop-blur-sm text-white px-2 sm:px-4 lg:px-6 py-2 sm:py-3 rounded-lg text-xs sm:text-sm lg:text-base font-medium transition-all duration-200 border border-gray-600 min-w-0 flex-shrink">
                    <svg className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    <span className="hidden sm:inline truncate">Watching</span>
                    <span className="sm:hidden truncate">Watch</span>
                    <span className="bg-blue-600 text-white text-xs px-1 sm:px-2 py-1 rounded-full ml-1 flex-shrink-0">
                      {formatPopularity(anime.popularity)}
                    </span>
                  </button>
                  
                  <button className="flex items-center gap-1 sm:gap-2 bg-gray-800/80 hover:bg-gray-700/80 backdrop-blur-sm text-white px-2 sm:px-4 lg:px-6 py-2 sm:py-3 rounded-lg text-xs sm:text-sm lg:text-base font-medium transition-all duration-200 border border-gray-600 min-w-0 flex-shrink">
                    <svg className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    <span className="hidden sm:inline truncate">To Watch</span>
                    <span className="sm:hidden truncate">Plan</span>
                    <span className="bg-green-600 text-white text-xs px-1 sm:px-2 py-1 rounded-full ml-1 flex-shrink-0">
                      {formatEpisodeCount(anime.episodes)} eps
                    </span>
                  </button>
                  
                  <button className="flex items-center gap-1 sm:gap-2 bg-gray-800/80 hover:bg-gray-700/80 backdrop-blur-sm text-white px-2 sm:px-4 lg:px-6 py-2 sm:py-3 rounded-lg text-xs sm:text-sm lg:text-base font-medium transition-all duration-200 border border-gray-600 min-w-0 flex-shrink">
                    <svg className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="hidden sm:inline truncate">Watched</span>
                    <span className="sm:hidden truncate">Done</span>
                    <span className="bg-yellow-600 text-white text-xs px-1 sm:px-2 py-1 rounded-full ml-1 flex-shrink-0">
                      {formatAverageScore(anime.averageScore)}
                    </span>
                  </button>
                  
                  <button 
                    onClick={handleAddToCollection}
                    className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-4 lg:px-6 py-2 sm:py-3 rounded-lg text-xs sm:text-sm lg:text-base font-medium transition-all duration-200 min-w-0 flex-shrink ${
                      anime && isAnimeInAnyCollection(anime.id)
                        ? 'bg-green-600 hover:bg-green-700 text-white'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    <svg className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    <span className="hidden sm:inline truncate">
                      {anime && isAnimeInAnyCollection(anime.id) ? 'In Collection' : 'Add to Collection'}
                    </span>
                    <span className="sm:hidden truncate">
                      {anime && isAnimeInAnyCollection(anime.id) ? 'Added' : 'Add'}
                    </span>
                  </button>
                </div>
                
                {/* Watch Buttons */}
                <div className="flex flex-wrap justify-center sm:justify-start gap-2 sm:gap-3 mt-4 sm:mt-6 max-w-full">
                  <Link 
                    to={createWatchUrl(getAnimeTitle(anime), anime.id)}
                    className="flex items-center gap-1 sm:gap-2 bg-purple-600 hover:bg-purple-700 text-white px-3 sm:px-4 lg:px-6 py-2 sm:py-3 rounded-lg text-xs sm:text-sm lg:text-base font-medium transition-all duration-200 shadow-lg hover:shadow-xl min-w-0 flex-shrink"
                  >
                    <svg className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                    </svg>
                    <span className="hidden sm:inline truncate">Watch Free Episodes</span>
                    <span className="sm:hidden truncate">Watch Free</span>
                    <span className="bg-purple-800 text-white text-xs px-1 sm:px-2 py-1 rounded-full ml-1 flex-shrink-0">
                      FREE
                    </span>
                  </Link>

                  {hasTrailer(anime) ? (
                    <button 
                      onClick={() => {
                        const trailerUrl = getTrailerUrl(anime);
                        if (trailerUrl) {
                          window.open(trailerUrl, '_blank');
                        }
                      }}
                      className="flex items-center gap-1 sm:gap-2 bg-red-600 hover:bg-red-700 backdrop-blur-sm text-white px-3 sm:px-4 lg:px-6 py-2 sm:py-3 rounded-lg text-xs sm:text-sm lg:text-base font-medium transition-all duration-200 border border-red-500 min-w-0 flex-shrink"
                    >
                      <svg className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                      <span className="hidden sm:inline truncate">Watch Trailer</span>
                      <span className="sm:hidden truncate">Trailer</span>
                    </button>
                  ) : (
                    <button 
                      disabled
                      className="flex items-center gap-1 sm:gap-2 bg-gray-600/50 text-gray-400 px-3 sm:px-4 lg:px-6 py-2 sm:py-3 rounded-lg text-xs sm:text-sm lg:text-base font-medium cursor-not-allowed border border-gray-600 min-w-0 flex-shrink"
                    >
                      <svg className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                      <span className="hidden sm:inline truncate">No Trailer Available</span>
                      <span className="sm:hidden truncate">No Trailer</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Tabs */}
        <div className="border-b border-gray-700 mb-6 sm:mb-8">
          <nav className="flex space-x-4 sm:space-x-8 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 sm:py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-400'
                    : 'border-transparent text-gray-400 hover:text-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-8 sm:space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 sm:gap-12">
              {/* Left Column - Details */}
              <div className="lg:col-span-1">
              <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-white">Details</h2>
              <div className="space-y-3 sm:space-y-4">
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                  <span className="text-gray-400 text-sm sm:text-base">Type</span>
                  <span className="text-white text-sm sm:text-base">{formatAnimeFormat(anime.format)}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                  <span className="text-gray-400 text-sm sm:text-base">Episodes</span>
                  <span className="text-white text-sm sm:text-base">{anime.episodes || 'N/A'}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                  <span className="text-gray-400 text-sm sm:text-base">Genres</span>
                  <span className="text-white text-sm sm:text-base">{anime.genres?.join(', ') || 'N/A'}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                  <span className="text-gray-400 text-sm sm:text-base">Aired</span>
                  <span className="text-white text-sm sm:text-base">
                    {anime.startDate ? formatAnimeDate(anime.startDate) : 'N/A'}
                    {anime.endDate && anime.endDate.year ? ` - ${formatAnimeDate(anime.endDate)}` : ''}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                  <span className="text-gray-400 text-sm sm:text-base">Status</span>
                  <span className="text-white text-sm sm:text-base">{formatAnimeStatus(anime.status)}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                  <span className="text-gray-400 text-sm sm:text-base">Season</span>
                  <span className="text-white text-sm sm:text-base">
                    {anime.season && anime.seasonYear ? `${anime.season} ${anime.seasonYear}` : 'N/A'}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                  <span className="text-gray-400 text-sm sm:text-base">Studios</span>
                  <span className="text-white text-sm sm:text-base">{getAnimeStudio(anime)}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                  <span className="text-gray-400 text-sm sm:text-base">Source</span>
                  <span className="text-white text-sm sm:text-base">{anime.source || 'N/A'}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                  <span className="text-gray-400 text-sm sm:text-base">Adult Content</span>
                  <span className="text-white text-sm sm:text-base">{anime.isAdult ? 'Yes' : 'No'}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-0">
                  <span className="text-gray-400 text-sm sm:text-base">Duration</span>
                  <span className="text-white text-sm sm:text-base">{anime.duration ? `${anime.duration} min` : 'N/A'}</span>
                </div>
              </div>
            </div>
            
            {/* Right Column - Description */}
            <div className="lg:col-span-2">
              <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-white">Description</h2>
              <div className="space-y-4">
                <div 
                  className="text-gray-300 leading-relaxed text-sm sm:text-base"
                  dangerouslySetInnerHTML={{ 
                    __html: anime.description || 'No description available.' 
                  }}
                />
              </div>
            </div>
          </div>
        </div>
        )}

        {/* Relations Tab */}
        {activeTab === 'relations' && (
          <div>
            <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-white">Related Anime</h2>
            {anime.relations?.edges && anime.relations.edges.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 md:gap-6">
                {anime.relations.edges.map((relation) => {
                  const relatedAnime = relation.node;
                  return (
                    <Link
                      key={relatedAnime.id}
                      to={createAnimeDetailUrl(relatedAnime.title?.romaji || relatedAnime.title?.english || `Anime ${relatedAnime.id}`, relatedAnime.id)}
                      className="group cursor-pointer"
                    >
                      <div className="bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                        <div className="relative aspect-[3/4]">
                          <img
                            src={relatedAnime.coverImage?.large || relatedAnime.coverImage?.medium || 'https://via.placeholder.com/300x400/374151/9CA3AF?text=No+Image'}
                            alt={relatedAnime.title?.english || relatedAnime.title?.romaji || 'Related Anime'}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = 'https://via.placeholder.com/300x400/374151/9CA3AF?text=No+Image';
                            }}
                          />
                          
                          {/* Relation Type Badge */}
                          <div className="absolute top-1 sm:top-2 left-1 sm:left-2 bg-blue-600 text-white px-1 sm:px-2 py-1 rounded text-xs font-medium">
                            {relation.relationType?.replace('_', ' ') || 'Related'}
                          </div>
                          
                          {/* Score Badge */}
                          {relatedAnime.averageScore && (
                            <div className="absolute top-1 sm:top-2 right-1 sm:right-2 bg-black bg-opacity-70 text-yellow-400 px-1 sm:px-2 py-1 rounded text-xs font-medium flex items-center gap-1">
                              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                              {(relatedAnime.averageScore / 10).toFixed(1)}
                            </div>
                          )}
                        </div>
                        
                        <div className="p-3 sm:p-4">
                          <h3 className="text-white font-medium text-xs sm:text-sm leading-tight mb-2 group-hover:text-blue-400 transition-colors duration-200">
                            {relatedAnime.title?.english || relatedAnime.title?.romaji || 'Unknown Title'}
                          </h3>
                          <div className="flex items-center justify-between text-xs text-gray-400">
                            <span>{relatedAnime.startDate?.year || 'N/A'}</span>
                            <span className="capitalize">{relatedAnime.format?.toLowerCase().replace('_', ' ') || 'N/A'}</span>
                          </div>
                          <div className="mt-1 text-xs text-gray-500 capitalize">
                            {formatAnimeStatus(relatedAnime.status)}
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-gray-400 text-lg mb-2">No related anime found</div>
                <div className="text-gray-500 text-sm">This anime doesn't have any known relations.</div>
              </div>
            )}
          </div>
        )}

        {/* Characters Tab */}
        {activeTab === 'characters' && (
          <div>
            <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 md:mb-8 text-white">Characters & Voice Actors</h2>
            {anime.characters?.edges && anime.characters.edges.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
                {anime.characters.edges.map((characterEdge) => {
                  const character = characterEdge.node;
                  const voiceActor = characterEdge.voiceActors?.[0]; // Get the first (main) voice actor
                  
                  return (
                    <div key={character.id} className="bg-gray-800 rounded-lg overflow-hidden shadow-lg">
                      <div className="flex">
                        {/* Character Side */}
                        <div className="flex-1 flex">
                          <div className="w-16 h-20 sm:w-20 sm:h-24 flex-shrink-0">
                            <img
                              src={character.image?.large || character.image?.medium || 'https://via.placeholder.com/80x96/374151/9CA3AF?text=No+Image'}
                              alt={character.name?.full || 'Character'}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.src = 'https://via.placeholder.com/80x96/374151/9CA3AF?text=No+Image';
                              }}
                            />
                          </div>
                          <div className="flex-1 p-2 sm:p-3 flex flex-col justify-center">
                            <h3 className="text-white font-medium text-xs sm:text-sm leading-tight mb-1">
                              {character.name?.full || 'Unknown Character'}
                            </h3>
                            <div className="text-xs text-blue-400 font-medium">
                              {characterEdge.role || 'Unknown Role'}
                            </div>
                            {character.name?.native && (
                              <div className="text-xs text-gray-400 mt-1">
                                {character.name.native}
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {/* Voice Actor Side */}
                        {voiceActor && (
                          <div className="flex-1 flex flex-row-reverse">
                            <div className="w-16 h-20 sm:w-20 sm:h-24 flex-shrink-0">
                              <img
                                src={voiceActor.image?.large || 'https://via.placeholder.com/80x96/374151/9CA3AF?text=No+Image'}
                                alt={voiceActor.name?.full || 'Voice Actor'}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  target.src = 'https://via.placeholder.com/80x96/374151/9CA3AF?text=No+Image';
                                }}
                              />
                            </div>
                            <div className="flex-1 p-2 sm:p-3 flex flex-col justify-center text-right">
                              <h3 className="text-white font-medium text-xs sm:text-sm leading-tight mb-1">
                                {voiceActor.name?.full || 'Unknown Voice Actor'}
                              </h3>
                              <div className="text-xs text-green-400 font-medium">
                                {voiceActor.languageV2 || 'Japanese'}
                              </div>
                              {voiceActor.name?.native && (
                                <div className="text-xs text-gray-400 mt-1">
                                  {voiceActor.name.native}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-gray-400 text-lg mb-2">No character information found</div>
                <div className="text-gray-500 text-sm">Character data is not available for this anime.</div>
              </div>
            )}
          </div>
        )}

        {/* Staff Tab */}
        {activeTab === 'staff' && (
          <div>
            <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 md:mb-8 text-white">Production Staff</h2>
            {anime.staff?.edges && anime.staff.edges.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
                {anime.staff.edges.map((staffEdge) => {
                  const staff = staffEdge.node;
                  
                  return (
                    <div key={staff.id} className="bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300">
                      <div className="flex">
                        <div className="w-16 h-20 sm:w-20 sm:h-24 flex-shrink-0">
                          <img
                            src={staff.image?.large || staff.image?.medium || 'https://via.placeholder.com/80x96/374151/9CA3AF?text=No+Image'}
                            alt={staff.name?.full || 'Staff Member'}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = 'https://via.placeholder.com/80x96/374151/9CA3AF?text=No+Image';
                            }}
                          />
                        </div>
                        <div className="flex-1 p-2 sm:p-3 flex flex-col justify-center">
                          <h3 className="text-white font-medium text-xs sm:text-sm leading-tight mb-1">
                            {staff.name?.full || 'Unknown Staff'}
                          </h3>
                          <div className="text-xs text-blue-400 font-medium mb-1">
                            {staffEdge.role || 'Unknown Role'}
                          </div>
                          {staff.primaryOccupations && staff.primaryOccupations.length > 0 && (
                            <div className="text-xs text-gray-400 mb-1">
                              {staff.primaryOccupations.join(', ')}
                            </div>
                          )}
                          {staff.name?.native && (
                            <div className="text-xs text-gray-500">
                              {staff.name.native}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-gray-400 text-lg mb-2">No staff information found</div>
                <div className="text-gray-500 text-sm">Staff data is not available for this anime.</div>
              </div>
            )}
          </div>
        )}

        {/* Reviews Tab */}
        {activeTab === 'reviews' && (
          <div>
            <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 md:mb-8 text-white">User Reviews</h2>
            {anime.reviews?.nodes && anime.reviews.nodes.length > 0 ? (
              <div className="space-y-4 sm:space-y-6">
                {anime.reviews.nodes.map((review) => (
                  <div key={review.id} className="bg-gray-800 rounded-lg p-4 sm:p-6 shadow-lg">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-4 gap-3 sm:gap-0">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-600 rounded-full flex items-center justify-center">
                          <span className="text-white font-bold text-xs sm:text-sm">
                            {review.user?.name?.charAt(0).toUpperCase() || 'U'}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-white font-medium text-sm sm:text-base">
                            {review.user?.name || 'Anonymous User'}
                          </h3>
                          <div className="text-gray-400 text-xs sm:text-sm">
                            {new Date(review.createdAt * 1000).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 sm:space-x-4 ml-11 sm:ml-0">
                        {review.rating && (
                          <div className="flex items-center space-x-1">
                            <span className="text-yellow-400">★</span>
                            <span className="text-white font-medium text-sm">{review.rating}/100</span>
                          </div>
                        )}
                        <div className="flex items-center space-x-2 text-xs sm:text-sm text-gray-400">
                          <span>👍 {review.ratingAmount || 0}</span>
                        </div>
                      </div>
                    </div>
                    
                    {review.summary && (
                      <div className="mb-3">
                        <h4 className="text-blue-400 font-medium mb-2">Summary</h4>
                        <p className="text-gray-300 text-sm leading-relaxed">
                          {review.summary}
                        </p>
                      </div>
                    )}
                    
                    {review.body && (
                      <div>
                        <h4 className="text-blue-400 font-medium mb-2">Review</h4>
                        <div 
                          className="text-gray-300 text-sm leading-relaxed prose prose-sm prose-invert max-w-none"
                          dangerouslySetInnerHTML={{ 
                            __html: review.body.replace(/\n/g, '<br>') 
                          }}
                        />
                      </div>
                    )}
                    
                    <div className="mt-4 pt-4 border-t border-gray-700 flex items-center justify-between text-xs text-gray-500">
                      <span>Review #{review.id}</span>
                      {review.score && (
                        <span>Overall Score: {review.score}/100</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-gray-400 text-lg mb-2">No reviews found</div>
                <div className="text-gray-500 text-sm">No user reviews are available for this anime yet.</div>
              </div>
            )}
          </div>
        )}

        {/* Recommendations Section */}
        {anime.recommendations?.nodes && anime.recommendations.nodes.length > 0 && (
          <div className="mt-8 sm:mt-12 md:mt-16">
            <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 md:mb-8 text-white">Recommendations</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 md:gap-6">
              {anime.recommendations.nodes.slice(0, 10).map((recommendation) => {
                const recommendedAnime = recommendation.mediaRecommendation;
                if (!recommendedAnime) return null;
                
                return (
                  <Link
                    key={recommendedAnime.id}
                    to={createAnimeDetailUrl(recommendedAnime.title?.romaji || recommendedAnime.title?.english || `Anime ${recommendedAnime.id}`, recommendedAnime.id)}
                    className="group cursor-pointer"
                  >
                    <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-gray-800 shadow-lg">
                       <img
                         src={recommendedAnime.coverImage?.large || recommendedAnime.coverImage?.medium || 'https://via.placeholder.com/300x400/374151/9CA3AF?text=No+Image'}
                         alt={recommendedAnime.title?.english || recommendedAnime.title?.romaji || 'Anime'}
                         className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                         onError={(e) => {
                           const target = e.target as HTMLImageElement;
                           target.src = 'https://via.placeholder.com/300x400/374151/9CA3AF?text=No+Image';
                         }}
                       />
                       
                       {/* Rating Badge */}
                       {recommendedAnime.averageScore && (
                         <div className="absolute top-1 sm:top-2 left-1 sm:left-2 bg-black bg-opacity-70 text-yellow-400 px-1 sm:px-2 py-1 rounded text-xs font-medium flex items-center gap-1">
                           <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                             <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                           </svg>
                           {(recommendedAnime.averageScore / 10).toFixed(1)}
                         </div>
                       )}
                       
                       {/* Action Icons on Hover */}
                       <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                         <button className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white p-2 rounded-full transition-all duration-200">
                           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                           </svg>
                         </button>
                         <button className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white p-2 rounded-full transition-all duration-200">
                           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                           </svg>
                         </button>
                       </div>
                     </div>
                     
                     {/* Anime Info */}
                     <div className="mt-2 sm:mt-3">
                       <h3 className="text-white font-medium text-xs sm:text-sm leading-tight mb-1 group-hover:text-blue-400 transition-colors duration-200">
                         {recommendedAnime.title?.english || recommendedAnime.title?.romaji || 'Unknown Title'}
                       </h3>
                       <div className="flex items-center justify-between text-xs text-gray-400">
                         <span>{recommendedAnime.startDate?.year || 'N/A'}</span>
                         <span>{recommendedAnime.genres?.[0] || recommendedAnime.format || 'N/A'}</span>
                       </div>
                     </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Collection Modals */}
      <ChooseCollectionModal
        isOpen={showChooseCollectionModal}
        onClose={() => setShowChooseCollectionModal(false)}
        onSelectCollection={handleSelectCollection}
        onCreateNew={handleCreateNewCollection}
        collections={collections.map(collection => ({
          id: collection.id.toString(),
          title: collection.title,
          description: collection.description || '',
          isPrivate: collection.isPrivate,
          animeCount: collection.animeList.length,
          thumbnail: collection.animeList[0]?.image
        }))}
      />

      <CollectionModal
        isOpen={showCreateCollectionModal}
        onClose={() => setShowCreateCollectionModal(false)}
        onSubmit={handleCreateCollection}
      />
    </div>
  );
};

export default AnimeDetail;