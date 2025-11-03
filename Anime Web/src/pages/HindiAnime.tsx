import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSpotlightAnime, useHindiAnimeSearch, useHindiDubbedAnime, useOngoingAnime, useTop10Anime } from '../hooks/useAnimaHD';
import { getAnimaHDImageUrl, getAnimaHDImageUrls, getAnimaHDTrailerUrl } from '../services/animahdApi';
import type { AnimaHDAnime } from '../services/animahdApi';
import { useCollections } from '../hooks/useCollections';
import SEOHead from '../components/SEOHead';
import LazyImage from '../components/LazyImage';
import AnimeSection from '../components/AnimeSection';
import AnimeMoviesSection from '../components/AnimeMoviesSection';
import EnglishDubsSection from '../components/EnglishDubsSection';
import ChooseCollectionModal from '../components/ChooseCollectionModal';
import CollectionModal from '../components/CollectionModal';
import type { AnimeItem } from '../services/collectionsService';

const HindiAnime = () => {
  const { data: spotlightData, loading: spotlightLoading, error: spotlightError } = useSpotlightAnime();
  const { data: searchData, loading: searchLoading, search, reset } = useHindiAnimeSearch();
  const { data: hindiDubbedData, loading: hindiDubbedLoading, error: hindiDubbedError } = useHindiDubbedAnime();
  const { data: ongoingData, loading: ongoingLoading, error: ongoingError } = useOngoingAnime();
  const { data: top10Data, loading: top10Loading, error: top10Error } = useTop10Anime();

  // Collections functionality
  const { collections, addAnimeToCollection, createCollection } = useCollections();

  const [searchQuery, setSearchQuery] = useState('');
  const [currentSpotlight, setCurrentSpotlight] = useState(0);
  const [videoError, setVideoError] = useState(false);
  
  // Collection modal states
  const [showChooseCollectionModal, setShowChooseCollectionModal] = useState(false);
  const [showCreateCollectionModal, setShowCreateCollectionModal] = useState(false);
  const [selectedAnimeForCollection, setSelectedAnimeForCollection] = useState<AnimaHDAnime | null>(null);

  // Collection handlers
  const handleAddToCollection = () => {
    if (spotlightData && spotlightData.length > 0) {
      const currentAnime = spotlightData[currentSpotlight];
      setSelectedAnimeForCollection(currentAnime);
      setShowChooseCollectionModal(true);
    }
  };

  const handleSelectCollection = (collectionId: string) => {
    if (selectedAnimeForCollection) {
      const animeItem: AnimeItem = {
        id: parseInt(selectedAnimeForCollection.movieId) || Date.now(),
        title: selectedAnimeForCollection.title,
        image: getAnimaHDImageUrl(selectedAnimeForCollection.poster || selectedAnimeForCollection.cover),
        year: parseInt(selectedAnimeForCollection.releaseYear) || new Date().getFullYear(),
        format: Array.isArray(selectedAnimeForCollection.genre) ? selectedAnimeForCollection.genre.join(', ') : selectedAnimeForCollection.genre || 'Unknown',
        score: parseFloat(selectedAnimeForCollection.rating) || 0
      };
      
      addAnimeToCollection(parseInt(collectionId), animeItem);
      setShowChooseCollectionModal(false);
      setSelectedAnimeForCollection(null);
    }
  };

  const handleCreateNewCollection = () => {
    setShowChooseCollectionModal(false);
    setShowCreateCollectionModal(true);
  };

  const handleCreateCollection = (collectionData: { title: string; description?: string; isPrivate: boolean }) => {
    const newCollection = createCollection(collectionData);
    if (newCollection && selectedAnimeForCollection) {
      const animeItem: AnimeItem = {
        id: parseInt(selectedAnimeForCollection.movieId) || Date.now(),
        title: selectedAnimeForCollection.title,
        image: getAnimaHDImageUrl(selectedAnimeForCollection.poster || selectedAnimeForCollection.cover),
        year: parseInt(selectedAnimeForCollection.releaseYear) || new Date().getFullYear(),
        format: Array.isArray(selectedAnimeForCollection.genre) ? selectedAnimeForCollection.genre.join(', ') : selectedAnimeForCollection.genre || 'Unknown',
        score: parseFloat(selectedAnimeForCollection.rating) || 0
      };
      
      addAnimeToCollection(newCollection.id, animeItem);
    }
    setShowCreateCollectionModal(false);
    setSelectedAnimeForCollection(null);
  };

  // Create detail URL for Hindi anime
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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      search(searchQuery.trim());
    } else {
      reset();
    }
  };

  const nextSpotlight = () => {
    setCurrentSpotlight((prev) => (prev + 1) % spotlightData.length);
    setVideoError(false); // Reset video error when changing spotlight
  };

  const prevSpotlight = () => {
    setCurrentSpotlight((prev) => (prev - 1 + spotlightData.length) % spotlightData.length);
    setVideoError(false); // Reset video error when changing spotlight
  };

  const currentAnime = spotlightData[currentSpotlight];

  const formatGenres = (genres: string[]) => {
    return genres.join(' • ');
  };



  return (
    <>
      <SEOHead 
        title="Hindi Anime - AnimeHubInsider"
        description="Watch the latest Hindi dubbed anime series and movies. Discover popular anime with Hindi audio and subtitles."
        keywords="hindi anime, hindi dubbed anime, anime in hindi, bollywood anime"
      />
      
      <div className="min-h-screen bg-gray-900">
        {/* Hero Spotlight Section */}
        {spotlightLoading ? (
          <div className="relative h-screen flex items-center justify-center bg-gradient-to-r from-gray-900 to-gray-800">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-white text-lg">Loading spotlight anime...</p>
            </div>
          </div>
        ) : spotlightError ? (
          <div className="relative h-screen flex items-center justify-center bg-gradient-to-r from-gray-900 to-gray-800">
            <div className="text-center">
              <p className="text-red-400 text-lg mb-4">Error loading spotlight: {spotlightError}</p>
              <button 
                onClick={() => window.location.reload()} 
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
              >
                Retry
              </button>
            </div>
          </div>
        ) : currentAnime ? (
          <div className="relative h-screen overflow-hidden">
            {/* Background Video/Image */}
            <div className="absolute inset-0">
              {(() => {
                const trailerUrl = getAnimaHDTrailerUrl(currentAnime.trailer);
                const hasTrailer = trailerUrl && !videoError;
                
                return hasTrailer ? (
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
                      title={`${currentAnime.title} Trailer`}
                    />
                    {/* Enhanced gradient overlays for video */}
                    <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent"></div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/40"></div>
                  </>
                ) : (
                  <>
                    {/* Image Background Fallback */}
                    <LazyImage
                    src={getAnimaHDImageUrl(currentAnime.cover)}
                    fallbackUrls={getAnimaHDImageUrls(currentAnime.cover).slice(1)}
                    alt={currentAnime.title}
                    className="w-full h-full object-cover"
                  />
                    <div className="absolute inset-0 bg-black bg-opacity-60"></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-transparent"></div>
                  </>
                );
              })()}
            </div>

            {/* Content */}
            <div className="relative z-10 h-full flex items-center">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                <div className="max-w-2xl">
                  {/* Language Badge */}
                  <div className="mb-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-orange-600 text-white">
                      🇮🇳 {currentAnime.language}
                    </span>
                  </div>

                  {/* Title */}
                  <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 leading-tight">
                    {currentAnime.title}
                  </h1>

                  {/* Meta Info */}
                  <div className="flex flex-wrap items-center gap-4 mb-6 text-gray-300">
                    <span className="flex items-center">
                      ⭐ {currentAnime.rating}
                    </span>
                    <span>{currentAnime.releaseYear}</span>
                    <span>{currentAnime.episodes} Episodes</span>
                    <span>{currentAnime.duration}</span>
                    <span className="px-2 py-1 bg-green-600 text-white text-xs rounded">
                      {currentAnime.status}
                    </span>
                  </div>

                  {/* Genres */}
                  <div className="mb-6">
                    <p className="text-blue-400 font-medium">
                      {formatGenres(currentAnime.genre)}
                    </p>
                  </div>

                  {/* Description */}
                  <p className="text-gray-300 text-lg mb-8 leading-relaxed line-clamp-4">
                    {currentAnime.storyLine}
                  </p>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-4">
                    <Link 
                      to={createHindiAnimeDetailUrl(currentAnime)}
                      className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center space-x-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h1m4 0h1m-6-8h8a2 2 0 012 2v8a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2z" />
                      </svg>
                      <span>Watch Now</span>
                    </Link>
                    <button 
                      onClick={handleAddToCollection}
                      className="bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300 border border-white/20 hover:border-white/40 flex items-center space-x-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                      <span>Add to Collection</span>
                    </button>
                    {currentAnime.trailer && (
                      <button 
                        onClick={() => window.open(currentAnime.trailer, '_blank')}
                        className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center space-x-2"
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                        </svg>
                        <span>Watch Trailer</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation Arrows */}
            {spotlightData.length > 1 && (
              <>
                <button
                  onClick={prevSpotlight}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-75 text-white p-3 rounded-full transition-all z-20"
                >
                  ←
                </button>
                <button
                  onClick={nextSpotlight}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-75 text-white p-3 rounded-full transition-all z-20"
                >
                  →
                </button>
              </>
            )}

            {/* Spotlight Indicators */}
            {spotlightData.length > 1 && (
              <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-2 z-20">
                {spotlightData.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSpotlight(index)}
                    className={`w-3 h-3 rounded-full transition-all ${
                      index === currentSpotlight ? 'bg-white' : 'bg-white bg-opacity-50'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        ) : null}

        {/* Search Section */}
        <div className="bg-gray-800 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-white mb-4">Search Hindi Anime</h2>
              <p className="text-gray-400">Discover your favorite anime in Hindi</p>
            </div>

            <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-8">
              <div className="flex">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for Hindi anime..."
                  className="flex-1 px-4 py-3 bg-gray-700 text-white rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  disabled={searchLoading}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white px-8 py-3 rounded-r-lg transition-colors"
                >
                  {searchLoading ? '...' : 'Search'}
                </button>
              </div>
            </form>

            {/* Search Results */}
            {searchData.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {searchData.map((anime) => (
                  <Link key={anime._id} to={createHindiAnimeDetailUrl(anime)} className="bg-gray-700 rounded-lg overflow-hidden hover:bg-gray-600 transition-colors">
                    <div className="aspect-[3/4] relative">
                      <LazyImage
                        src={getAnimaHDImageUrl(anime.poster)}
                        fallbackUrls={getAnimaHDImageUrls(anime.poster).slice(1)}
                        alt={anime.title}
                        className="w-full h-full object-cover"
                      />

                    </div>
                    <div className="p-4">
                      <h3 className="text-white font-semibold mb-2 line-clamp-2">{anime.title}</h3>
                      <p className="text-gray-400 text-sm mb-2">
                        {anime.season && `${anime.season} • `}
                        {anime.language}
                      </p>
                      <p className="text-blue-400 text-sm">⭐ {anime.rating}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Top 10 Anime Section */}
        <AnimeSection
          title="🏆 Top 10 Most Popular"
          subtitle="The most watched and highest rated anime series"
          content={top10Data || []}
          loading={top10Loading}
          error={top10Error}
          showRanking={true}
          autoSlide={true}
          slideInterval={5000}
          color="purple"
        />

        {/* Hindi Dubbed Section */}
        <AnimeSection
          title="Hindi Dubbed Anime"
          subtitle="Popular anime series and movies dubbed in Hindi"
          content={hindiDubbedData?.slice(0, 10) || []}
          loading={hindiDubbedLoading}
          error={hindiDubbedError}
          autoSlide={true}
          slideInterval={6000}
          color="blue"
        />

        {/* Ongoing Anime Section */}
        <AnimeSection
          title="Currently Airing Anime"
          subtitle="Latest episodes of ongoing anime series"
          content={ongoingData?.slice(0, 10) || []}
          loading={ongoingLoading}
          error={ongoingError}
          autoSlide={true}
          slideInterval={7000}
          color="green"
        />

        {/* Anime Movies Section */}
        <AnimeMoviesSection
          title="🎬 Anime Movies"
          subtitle="Latest and popular anime movies collection"
          autoSlide={true}
          slideInterval={8000}
          color="red"
        />

        {/* English Dubs Section */}
        <EnglishDubsSection
          title="🎭 English Dubs"
          subtitle="Popular anime series with English dubbing"
          autoSlide={true}
          slideInterval={9000}
          color="orange"
        />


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
    </>
  );
};

export default HindiAnime;