import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { getAnimeTitle, getAnimeImage, type Anime } from '../services/anilistApi';
import { createAnimeDetailUrl } from '../utils/slugUtils';
import { useCollections } from '../hooks/useCollections';
import ChooseCollectionModal from './ChooseCollectionModal';
import CollectionModal from './CollectionModal';
import type { AnimeItem } from '../services/collectionsService';

interface HeroSectionProps {
  featuredAnime?: Anime;
  loading?: boolean;
}

const HeroSection: React.FC<HeroSectionProps> = ({ featuredAnime, loading }) => {
  const [imageError, setImageError] = useState(false);
  const [videoError, setVideoError] = useState(false);
  
  // Collections functionality
  const { collections, addAnimeToCollection, createCollection } = useCollections();
  const [showChooseCollectionModal, setShowChooseCollectionModal] = useState(false);
  const [showCreateCollectionModal, setShowCreateCollectionModal] = useState(false);
  const [selectedAnime, setSelectedAnime] = useState<Anime | null>(null);
  
  // Get the best available background image
  const getBackgroundImage = () => {
    if (!featuredAnime) return null;
    
    // Priority: bannerImage > extraLarge cover > large cover
    return featuredAnime.bannerImage || 
           featuredAnime.coverImage?.extraLarge || 
           featuredAnime.coverImage?.large;
  };

  // Get trailer video URL
  const getTrailerUrl = () => {
    if (!featuredAnime?.trailer || videoError) return null;
    
    // Support YouTube trailers
    if (featuredAnime.trailer.site?.toLowerCase() === 'youtube') {
      return `https://www.youtube.com/embed/${featuredAnime.trailer.id}?autoplay=1&mute=1&loop=1&playlist=${featuredAnime.trailer.id}&controls=0&showinfo=0&rel=0&iv_load_policy=3&modestbranding=1&disablekb=1`;
    }
    
    return null;
  };

  const backgroundImage = getBackgroundImage();
  const trailerUrl = getTrailerUrl();
  const hasTrailer = trailerUrl && !videoError;

  // Collection handlers
  const handleAddToCollection = () => {
    if (!featuredAnime) return;
    setSelectedAnime(featuredAnime);
    setShowChooseCollectionModal(true);
  };

  const handleSelectCollection = async (collectionId: string) => {
    if (!selectedAnime) return;
    
    const animeItem: AnimeItem = {
      id: selectedAnime.id,
      title: getAnimeTitle(selectedAnime),
      image: getAnimeImage(selectedAnime),
      year: selectedAnime.seasonYear || new Date().getFullYear(),
      format: selectedAnime.format || undefined,
      score: selectedAnime.averageScore || undefined
    };
    
    await addAnimeToCollection(parseInt(collectionId), animeItem);
    setSelectedAnime(null);
  };

  const handleCreateNewCollection = () => {
    setShowChooseCollectionModal(false);
    setShowCreateCollectionModal(true);
  };

  const handleCreateCollection = async (collectionData: { title: string; description: string; isPrivate: boolean }) => {
    if (!selectedAnime) return;
    
    const newCollection = createCollection({
      title: collectionData.title,
      description: collectionData.description,
      isPrivate: collectionData.isPrivate
    });
    
    if (newCollection) {
      const animeItem: AnimeItem = {
        id: selectedAnime.id,
        title: getAnimeTitle(selectedAnime),
        image: getAnimeImage(selectedAnime),
        year: selectedAnime.seasonYear || new Date().getFullYear(),
        format: selectedAnime.format || undefined,
        score: selectedAnime.averageScore || undefined
      };
      
      addAnimeToCollection(newCollection.id, animeItem);
    }
    setSelectedAnime(null);
  };

  return (
    <section className="relative h-[calc(100vh-4rem)] flex items-center justify-start overflow-hidden">
      {/* Background Video/Image */}
      <div className="absolute inset-0 z-0">
        {hasTrailer ? (
          <>
            {/* Video Background */}
            <iframe
              src={trailerUrl}
              className="w-full h-full object-cover scale-110"
              style={{ 
                border: 'none',
                pointerEvents: 'none',
                minWidth: '100vw',
                minHeight: '100vh'
              }}
              onError={() => setVideoError(true)}
              allow="autoplay; encrypted-media"
              title={featuredAnime ? `${getAnimeTitle(featuredAnime)} Trailer` : 'Anime Trailer'}
            />
            {/* Enhanced gradient overlays for video */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/40"></div>
          </>
        ) : backgroundImage && !imageError ? (
          <>
            {/* Image Background */}
            <img
              src={backgroundImage}
              alt={featuredAnime ? getAnimeTitle(featuredAnime) : 'Anime Background'}
              className="w-full h-full object-cover scale-105 transition-transform duration-700 ease-out"
              onError={() => setImageError(true)}
              onLoad={(e) => {
                const img = e.target as HTMLImageElement;
                img.style.filter = 'blur(0px)';
              }}
              style={{ filter: 'blur(2px)' }}
            />
            {/* Enhanced gradient overlays for better text readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/30"></div>
          </>
        ) : (
          // Enhanced fallback background with anime-themed design
          <div className="w-full h-full bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
            <div className="w-full h-full bg-gradient-to-r from-black/60 via-transparent to-black/40 flex items-center justify-center">
              <div className="text-center text-gray-400">
                <div className="w-96 h-96 mx-auto mb-8 bg-gradient-to-b from-blue-600/20 to-purple-800/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <svg className="w-48 h-48 text-blue-400/40" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                  </svg>
                </div>
                <p className="text-lg font-medium">Discover Amazing Anime</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-left">
        <div className="max-w-3xl">
          {loading ? (
            <div className="animate-pulse">
              <div className="h-16 bg-gray-700/50 rounded mb-6"></div>
              <div className="h-8 bg-gray-700/50 rounded mb-4"></div>
              <div className="h-6 bg-gray-700/50 rounded mb-8 w-3/4"></div>
              <div className="flex gap-4 mb-6">
                <div className="h-8 w-24 bg-gray-700/50 rounded"></div>
                <div className="h-8 w-20 bg-gray-700/50 rounded"></div>
                <div className="h-8 w-16 bg-gray-700/50 rounded"></div>
              </div>
              <div className="flex gap-4">
                <div className="h-12 w-32 bg-gray-700/50 rounded"></div>
                <div className="h-12 w-32 bg-gray-700/50 rounded"></div>
              </div>
            </div>
          ) : (
            <>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-white mb-4 sm:mb-6 leading-tight drop-shadow-2xl">
                {featuredAnime ? getAnimeTitle(featuredAnime) : 'Discover Amazing Anime'}
              </h1>
              
              {/* Anime metadata */}
              {featuredAnime && (
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 md:gap-4 mb-4 sm:mb-6 text-xs sm:text-sm">
                  {featuredAnime.averageScore && (
                    <div className="flex items-center gap-1 bg-yellow-500/20 backdrop-blur-sm rounded-full px-3 py-1">
                      <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118l-2.8-2.034c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                      </svg>
                      <span className="text-white font-medium">{(featuredAnime.averageScore / 10).toFixed(1)}</span>
                    </div>
                  )}
                  {featuredAnime.seasonYear && (
                    <div className="bg-blue-500/20 backdrop-blur-sm rounded-full px-3 py-1">
                      <span className="text-blue-300 font-medium">{featuredAnime.seasonYear}</span>
                    </div>
                  )}
                  {featuredAnime.episodes && (
                    <div className="bg-purple-500/20 backdrop-blur-sm rounded-full px-3 py-1">
                      <span className="text-purple-300 font-medium">{featuredAnime.episodes} Episodes</span>
                    </div>
                  )}
                  {featuredAnime.genres && featuredAnime.genres.length > 0 && (
                    <div className="bg-green-500/20 backdrop-blur-sm rounded-full px-3 py-1">
                      <span className="text-green-300 font-medium">{featuredAnime.genres[0]}</span>
                    </div>
                  )}
                </div>
              )}
              
              <p className="text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl text-gray-200 mb-6 sm:mb-8 leading-relaxed drop-shadow-lg">
                {featuredAnime?.description 
                  ? featuredAnime.description.replace(/<[^>]*>/g, '').slice(0, 200) + '...'
                  : 'Explore the world of anime with our curated collection of the best shows and movies.'
                }
              </p>
              
              <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4">
                {featuredAnime ? (
                  <Link 
                    to={createAnimeDetailUrl(getAnimeTitle(featuredAnime), featuredAnime.id)}
                    className="btn-primary flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg text-sm sm:text-base"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Watch Now</span>
                  </Link>
                ) : (
                  <Link 
                    to="/catalog"
                    className="btn-primary flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                    <span>Browse Catalog</span>
                  </Link>
                )}
                
                {/* Watch Trailer Button - only show if trailer is available */}
                {featuredAnime?.trailer && (
                  <button 
                    onClick={() => {
                      const youtubeUrl = `https://www.youtube.com/watch?v=${featuredAnime.trailer?.id}`;
                      window.open(youtubeUrl, '_blank');
                    }}
                    className="btn-secondary flex items-center justify-center space-x-2 bg-red-600 hover:bg-red-700 text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg text-sm sm:text-base"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                    </svg>
                    <span>Watch Trailer</span>
                  </button>
                )}
                
                <button 
                  onClick={handleAddToCollection}
                  className="btn-secondary flex items-center justify-center space-x-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg font-semibold transition-all duration-300 border border-white/20 hover:border-white/40 text-sm sm:text-base"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  <span>Add to Collection</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10">
        <div className="animate-bounce">
          <svg className="w-6 h-6 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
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
    </section>
  );
};

export default HeroSection;