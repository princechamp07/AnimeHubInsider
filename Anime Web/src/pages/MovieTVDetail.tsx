import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useHybridMovieDetails, useHybridTVShowDetails } from '../hooks/useDetailedContent';
import { useCollections } from '../hooks/useCollections';
import ChooseCollectionModal from '../components/ChooseCollectionModal';
import CollectionModal from '../components/CollectionModal';
import SEOHead from '../components/SEOHead';
import { 
  getTMDBImageUrl, 
  getYouTubeUrl, 
  formatRuntime, 
  formatReleaseDate, 
  formatVoteAverage 
} from '../services/tmdbApi';
import { parseMovieIdFromSlug, parseTVShowIdFromSlug } from '../utils/slugUtils';
import { generateMovieStructuredData, generateTVShowStructuredData, generateWebsiteStructuredData } from '../utils/structuredData';

import type { AnimeItem } from '../services/collectionsService';
import type { MovieDetails, TVShowDetails, CastMember, Video } from '../services/tmdbApi';
import type { MadPlayMovieDetails, MadPlayTVShowDetails } from '../services/madplayApi';

type ContentType = 'movie' | 'tv';

// Union type for hybrid content details
type HybridMovieDetails = MovieDetails | MadPlayMovieDetails;
type HybridTVShowDetails = TVShowDetails | MadPlayTVShowDetails;
type HybridContentDetails = HybridMovieDetails | HybridTVShowDetails;

// No additional interfaces needed - using AnimeItem directly

const MovieTVDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  
  type TabType = 'overview' | 'cast' | 'crew' | 'videos' | 'similar';
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [showChooseCollectionModal, setShowChooseCollectionModal] = useState(false);
  const [showCreateCollectionModal, setShowCreateCollectionModal] = useState(false);

  // Determine content type from URL path
  const contentType: ContentType = location.pathname.startsWith('/movie') ? 'movie' : 'tv';
  
  // Extract ID from slug based on content type
  const contentId = slug ? (
    contentType === 'movie' 
      ? parseMovieIdFromSlug(slug)
      : parseTVShowIdFromSlug(slug)
  ) : null;

  // Fetch content details based on type using hybrid MadPlay + TMDB approach
  const movieData = useHybridMovieDetails(contentType === 'movie' ? contentId : null);
  const tvData = useHybridTVShowDetails(contentType === 'tv' ? contentId : null);
  
  const { details, credits, videos, similar, loading, error } = contentType === 'movie' ? movieData : tvData;
  const { 
    collections, 
    addAnimeToCollection, 
    createCollection 
  } = useCollections();

  // Helper function to check if movie/TV show is in any collection
  const isInAnyCollection = (itemId: number) => {
    return collections.some(collection => 
      collection.animeList.some(item => item.id === itemId)
    );
  };

  // Handle invalid content type or slug/ID
  useEffect(() => {
    if (!slug || !['movie', 'tv'].includes(contentType) || !contentId) {
      navigate('/404', { replace: true });
    }
  }, [contentType, slug, contentId, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500 mx-auto"></div>
          <p className="text-white mt-4 text-lg">Loading {contentType === 'movie' ? 'movie' : 'TV show'} details...</p>
        </div>
      </div>
    );
  }

  if (error || !details) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-4">
            {contentType === 'movie' ? 'Movie' : 'TV Show'} Not Found
          </h1>
          <p className="text-gray-400 mb-8">
            {error || `The ${contentType === 'movie' ? 'movie' : 'TV show'} you're looking for doesn't exist.`}
          </p>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors"
          >
            Go Back Home
          </button>
        </div>
      </div>
    );
  }

  // Content tabs
  const tabs: { id: TabType; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'cast', label: 'Cast' },
    { id: 'crew', label: 'Crew' },
    { id: 'videos', label: 'Videos' },
    { id: 'similar', label: 'Similar' },
  ];

  // Convert to collection item format
  const toCollectionItem = (item: HybridContentDetails): AnimeItem => {
    const isMovie = 'title' in item;
    // Use MadPlay image URL if available, fallback to TMDB
    const imageUrl = item.poster_path?.startsWith('http') 
      ? item.poster_path 
      : getTMDBImageUrl(item.poster_path);
    
    return {
      id: item.id,
      title: isMovie ? item.title : item.name,
      image: imageUrl,
      year: isMovie 
        ? new Date(item.release_date).getFullYear() 
        : new Date(item.first_air_date).getFullYear(),
      format: contentType === 'movie' ? 'Movie' : 'TV Show',
      score: Math.round(item.vote_average * 10), // Convert to 0-100 scale like anime scores
    };
  };

  const collectionItem = toCollectionItem(details);
  const itemInCollection = isInAnyCollection(details.id);

  // Get trailer video
  const trailer = videos?.results?.find(
    (video: Video) => video.type === 'Trailer' && video.site === 'YouTube'
  );

  // Get main cast (first 10)
  const mainCast = credits?.cast?.slice(0, 10) || [];
  
  // Get main crew (directors, writers, producers)
  const mainCrew = credits?.crew?.filter(
    (member) => ['Director', 'Writer', 'Producer', 'Executive Producer'].includes(member.job)
  ) || [];

  // Helper function to get image URL from either MadPlay or TMDB
  const getImageUrl = (imagePath: string | null, size?: 'w200' | 'w300' | 'w400' | 'w500' | 'w780' | 'w1280' | 'original') => {
    if (!imagePath) return '';
    return imagePath.startsWith('http') ? imagePath : getTMDBImageUrl(imagePath, size);
  };

  const title = 'title' in details ? details.title : details.name;
  const releaseDate = 'release_date' in details ? details.release_date : details.first_air_date;
  // Handle runtime for both TMDB and MadPlay data
  const runtime = 'runtime' in details 
    ? details.runtime 
    : ('episode_run_time' in details ? details.episode_run_time?.[0] : undefined);

  // Generate structured data
  const contentStructuredData = contentType === 'movie' 
    ? generateMovieStructuredData({
        id: details.id,
        title: title,
        description: details.overview || `Watch ${title} and more on AnimeHub`,
        image: getImageUrl(details.backdrop_path || details.poster_path, 'w1280'),
        url: `/${contentType}/${details.id}`,
        datePublished: releaseDate,
        genre: details.genres?.map(g => g.name) || [],
        duration: runtime ? `PT${runtime}M` : undefined,
        releaseDate: releaseDate,
        rating: {
          ratingValue: details.vote_average,
          ratingCount: details.vote_count
        }
      })
    : generateTVShowStructuredData({
        id: details.id,
        title: title,
        description: details.overview || `Watch ${title} and more on AnimeHub`,
        image: getImageUrl(details.backdrop_path || details.poster_path, 'w1280'),
        url: `/${contentType}/${details.id}`,
        datePublished: releaseDate,
        genre: details.genres?.map(g => g.name) || [],
        numberOfSeasons: 'number_of_seasons' in details ? details.number_of_seasons : undefined,
        numberOfEpisodes: 'number_of_episodes' in details ? details.number_of_episodes : undefined,
        startDate: releaseDate
      });

  const websiteStructuredData = generateWebsiteStructuredData();
  const combinedStructuredData = [contentStructuredData, websiteStructuredData];

  const pageTitle = `${title} - AnimeHub`;
  const pageDescription = details.overview || `Watch ${title} and more on AnimeHub`;
  const pageKeywords = `${title}, ${details.genres.map(g => g.name).join(', ')}, ${contentType}, watch online`;

  return (
    <>
      <SEOHead
        title={pageTitle}
        description={pageDescription}
        keywords={pageKeywords}
        image={getImageUrl(details.backdrop_path || details.poster_path, 'w1280')}
        url={`/${contentType}/${details.id}`}
        type={contentType === 'movie' ? 'video.movie' : 'video.tv_show'}
        structuredData={combinedStructuredData}
        canonical={`https://animehubinsider.com/${contentType}/${details.id}`}
      />
      
      <div className="bg-gray-900">
        {/* Hero Section */}
        <div className="relative h-[calc(100vh-4rem)]">
          {/* Background Image */}
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url(${getImageUrl(details.backdrop_path || details.poster_path, 'w1280')})`
            }}
          />
          
          {/* Floating Rocks Overlay - Hidden on mobile */}
          <div className="absolute inset-0 opacity-20 hidden sm:block">
            <div className="absolute top-20 left-[5%] w-3 h-3 sm:w-4 sm:h-4 bg-white rounded-full animate-float"></div>
            <div className="absolute top-40 right-[10%] w-4 h-4 sm:w-6 sm:h-6 bg-white rounded-full animate-float-delayed"></div>
            <div className="absolute bottom-40 left-[10%] w-2 h-2 sm:w-3 sm:h-3 bg-white rounded-full animate-float"></div>
            <div className="absolute bottom-60 right-[20%] w-3 h-3 sm:w-5 sm:h-5 bg-white rounded-full animate-float-delayed"></div>
          </div>
          
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/70 to-transparent"></div>
          
          {/* Content */}
          <div className="relative z-10 h-full flex items-center">
            <div className="container mx-auto px-4">
              <div className="flex flex-col lg:flex-row items-center gap-6 lg:gap-8">
                {/* Poster */}
                <div className="flex-shrink-0">
                  <img
                    src={getImageUrl(details.poster_path, 'w500')}
                    alt={title}
                    className="w-48 h-72 sm:w-56 sm:h-84 lg:w-64 lg:h-96 object-cover rounded-lg shadow-2xl"
                  />
                </div>
                
                {/* Info */}
                <div className="flex-1 text-white text-center">
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-6xl font-bold mb-3 sm:mb-4">{title}</h1>
                  
                  {/* Meta Info */}
                  <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 mb-4 sm:mb-6 text-sm sm:text-base lg:text-lg">
                    <span className="bg-blue-600 px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm">
                      {formatVoteAverage(details.vote_average)}
                    </span>
                    <span className="text-xs sm:text-sm lg:text-base">{formatReleaseDate(releaseDate)}</span>
                    {runtime && <span className="text-xs sm:text-sm lg:text-base">{formatRuntime(runtime)}</span>}
                    <div className="flex flex-wrap gap-1 sm:gap-2 justify-center">
                      {details.genres.slice(0, 3).map((genre) => (
                        <span key={genre.id} className="bg-gray-700 px-2 py-1 rounded text-xs sm:text-sm">
                          {genre.name}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  {/* Overview */}
                  <p className="text-sm sm:text-base lg:text-lg mb-6 sm:mb-8 max-w-3xl leading-relaxed">
                    {details.overview}
                  </p>
                  
                  {/* Action Buttons */}
                  <div className="flex flex-wrap justify-center gap-2 sm:gap-4 max-w-full">
                    {/* Watch for Free Button */}
                    <button
                      onClick={() => {
                        if (contentType === 'movie') {
                          navigate(`/watch-movie/${details.id}`);
                        } else {
                          // For TV shows, navigate to first episode of first season
                          navigate(`/watch-tv/${details.id}/1/1`);
                        }
                      }}
                      className="flex items-center gap-1 sm:gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-medium transition-all duration-200 shadow-lg hover:shadow-xl text-sm sm:text-base max-w-full min-w-0 flex-shrink"
                    >
                      <svg className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                      <span className="truncate">Watch for Free</span>
                      <span className="bg-purple-800 text-white text-xs px-1 sm:px-2 py-1 rounded-full ml-1 hidden sm:inline">
                        FREE
                      </span>
                    </button>
                    
                    {/* Collection Buttons */}
                    <button
                      onClick={() => setShowChooseCollectionModal(true)}
                      className={`px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-semibold transition-colors text-sm sm:text-base max-w-full min-w-0 flex-shrink ${
                        itemInCollection
                          ? 'bg-green-600 hover:bg-green-700 text-white'
                          : 'bg-blue-600 hover:bg-blue-700 text-white'
                      }`}
                    >
                      <span className="truncate">{itemInCollection ? 'In Collection' : 'Add to Collection'}</span>
                    </button>
                    
                    {/* Watch Buttons */}
                    {trailer ? (
                      <a
                        href={getYouTubeUrl(trailer.key)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-red-600 hover:bg-red-700 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-semibold transition-colors text-sm sm:text-base max-w-full min-w-0 flex-shrink"
                      >
                        <span className="truncate">Watch Trailer</span>
                      </a>
                    ) : (
                      <button
                        disabled
                        className="bg-gray-600 text-gray-400 px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-semibold cursor-not-allowed text-sm sm:text-base max-w-full min-w-0 flex-shrink"
                      >
                        <span className="truncate">No Trailer Available</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className="container mx-auto px-4 py-12">
          {/* Tabs */}
          <div className="flex flex-wrap gap-2 mb-8 border-b border-gray-700">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`px-6 py-3 font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'text-blue-400 border-b-2 border-blue-400'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="text-white">
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-bold mb-4">Synopsis</h2>
                  <p className="text-gray-300 leading-relaxed">{details.overview}</p>
                </div>
                
                {details.genres.length > 0 && (
                  <div>
                    <h3 className="text-xl font-semibold mb-3">Genres</h3>
                    <div className="flex flex-wrap gap-2">
                      {details.genres.map((genre) => (
                        <span key={genre.id} className="bg-gray-700 px-3 py-1 rounded-full text-sm">
                          {genre.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'cast' && (
              <div>
                <h2 className="text-2xl font-bold mb-6">Main Cast</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                  {mainCast.map((member: CastMember) => (
                    <div key={member.id} className="text-center">
                      <img
                        src={getImageUrl(member.profile_path, 'w200')}
                        alt={member.name}
                        className="w-full h-48 object-cover rounded-lg mb-3"
                      />
                      <h3 className="font-semibold text-sm">{member.name}</h3>
                      <p className="text-gray-400 text-xs">{member.character}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'crew' && (
              <div>
                <h2 className="text-2xl font-bold mb-6">Key Crew</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {mainCrew.map((member, index) => (
                    <div key={`${member.id}-${index}`} className="flex items-center space-x-4">
                      <img
                        src={getImageUrl(member.profile_path, 'w200')}
                        alt={member.name}
                        className="w-16 h-16 object-cover rounded-full"
                      />
                      <div>
                        <h3 className="font-semibold">{member.name}</h3>
                        <p className="text-gray-400 text-sm">{member.job}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'videos' && (
              <div>
                <h2 className="text-2xl font-bold mb-6">Videos</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {videos?.results?.map((video: Video) => (
                    <div key={video.id} className="bg-gray-800 rounded-lg overflow-hidden">
                      <div className="aspect-video bg-gray-700 flex items-center justify-center">
                        <a
                          href={getYouTubeUrl(video.key)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-red-500 hover:text-red-400 transition-colors"
                        >
                          <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z"/>
                          </svg>
                        </a>
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-sm">{video.name}</h3>
                        <p className="text-gray-400 text-xs">{video.type}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'similar' && (
              <div>
                <h2 className="text-2xl font-bold mb-6">Similar {contentType === 'movie' ? 'Movies' : 'TV Shows'}</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                  {similar.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => navigate(`/${contentType}/${item.id}`)}
                      className="cursor-pointer group"
                    >
                      <img
                        src={getImageUrl(item.poster_path, 'w300')}
                        alt={'title' in item ? item.title : item.name}
                        className="w-full h-64 object-cover rounded-lg group-hover:scale-105 transition-transform"
                      />
                      <h3 className="font-semibold text-sm mt-2 group-hover:text-blue-400 transition-colors">
                        {'title' in item ? item.title : item.name}
                      </h3>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showChooseCollectionModal && (
        <ChooseCollectionModal
          isOpen={showChooseCollectionModal}
          onClose={() => setShowChooseCollectionModal(false)}
          onSelectCollection={(collectionId: string) => {
            if (collectionItem) {
              addAnimeToCollection(parseInt(collectionId), collectionItem);
              setShowChooseCollectionModal(false);
            }
          }}
          onCreateNew={() => {
            setShowChooseCollectionModal(false);
            setShowCreateCollectionModal(true);
          }}
          collections={collections.map(collection => ({
            id: collection.id.toString(),
            title: collection.title,
            description: collection.description || '',
            isPrivate: collection.isPrivate,
            animeCount: collection.animeList.length,
            thumbnail: collection.animeList[0]?.image
          }))}
        />
      )}

      {showCreateCollectionModal && (
        <CollectionModal
          isOpen={showCreateCollectionModal}
          onClose={() => setShowCreateCollectionModal(false)}
          onSubmit={(collectionData: { title: string; description: string; isPrivate: boolean }) => {
            const newCollection = createCollection(collectionData);
            if (newCollection && collectionItem) {
              addAnimeToCollection(newCollection.id, collectionItem);
              setShowCreateCollectionModal(false);
            }
          }}
        />
      )}
    </>
  );
};

export default MovieTVDetail;