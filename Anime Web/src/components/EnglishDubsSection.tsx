import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LazyImage from './LazyImage';
import LanguageBadge from './LanguageBadge';
import StatusBadge from './StatusBadge';
import { getAnimaHDImageUrl, getAnimaHDImageUrls } from '../services/animahdApi';
import { useEnglishDubs } from '../hooks/useAnimaHD';

interface EnglishDubsSectionProps {
  title: string;
  subtitle?: string;
  autoSlide?: boolean;
  slideInterval?: number;
  showRanking?: boolean;
  color?: string;
}

const EnglishDubsSection: React.FC<EnglishDubsSectionProps> = ({
  title,
  subtitle,
  autoSlide = false,
  slideInterval = 5000,
  showRanking = false,
  color = 'blue'
}) => {
  const { data: content, loading, error } = useEnglishDubs();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const itemsPerView = 6;
  const maxIndex = Math.max(0, content.length - itemsPerView);

  // Create URL for Hindi anime detail page
  const createHindiAnimeDetailUrl = (anime: { url?: string; movieId?: string; title: string }) => {
    if (anime.url) {
      return `/hindi-anime/${anime.url}`;
    } else if (anime.movieId) {
      return `/hindi-anime/${anime.movieId}`;
    }
    return `/hindi-anime/${anime.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}`;
  };

  // Auto-slide functionality
  useEffect(() => {
    if (!autoSlide || isHovered || content.length <= itemsPerView) return;

    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev >= maxIndex ? 0 : prev + 1));
    }, slideInterval);

    return () => clearInterval(interval);
  }, [autoSlide, isHovered, maxIndex, slideInterval, content.length, itemsPerView]);

  const nextSlide = () => {
    setCurrentIndex(prev => Math.min(prev + 1, maxIndex));
  };

  const prevSlide = () => {
    setCurrentIndex(prev => Math.max(prev - 1, 0));
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(Math.min(index, maxIndex));
  };

  if (loading) {
    return (
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">{title}</h2>
            {subtitle && <p className="text-gray-400">{subtitle}</p>}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="bg-gray-700 rounded-lg aspect-[3/4] mb-2"></div>
                <div className="bg-gray-700 h-4 rounded mb-1"></div>
                <div className="bg-gray-700 h-3 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">{title}</h2>
            {subtitle && <p className="text-gray-400">{subtitle}</p>}
          </div>
          <div className="text-center py-8">
            <p className="text-red-400">Error loading English dubs: {error}</p>
          </div>
        </div>
      </section>
    );
  }

  if (!content || content.length === 0) {
    return (
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">{title}</h2>
            {subtitle && <p className="text-gray-400">{subtitle}</p>}
          </div>
          <div className="text-center py-8">
            <p className="text-gray-400">No English dubs available</p>
          </div>
        </div>
      </section>
    );
  }

  const colorClasses = {
    blue: 'from-blue-600 to-purple-600',
    red: 'from-red-600 to-pink-600',
    green: 'from-green-600 to-teal-600',
    orange: 'from-orange-600 to-red-600',
    purple: 'from-purple-600 to-indigo-600',
    yellow: 'from-yellow-600 to-orange-600'
  };

  const gradientClass = colorClasses[color as keyof typeof colorClasses] || colorClasses.blue;

  return (
    <section className="py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className={`text-2xl sm:text-3xl font-bold bg-gradient-to-r ${gradientClass} bg-clip-text text-transparent mb-2`}>
              {title}
            </h2>
            {subtitle && <p className="text-gray-400">{subtitle}</p>}
          </div>
          
          {/* Navigation buttons - only show on desktop */}
          {content.length > itemsPerView && (
            <div className="hidden sm:flex items-center space-x-2">
              <button
                onClick={prevSlide}
                disabled={currentIndex === 0}
                className="p-2 rounded-full bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                aria-label="Previous slide"
              >
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                onClick={nextSlide}
                disabled={currentIndex >= maxIndex}
                className="p-2 rounded-full bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                aria-label="Next slide"
              >
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}
        </div>

        <div 
          className="relative"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Mobile Grid Layout */}
          <div className="block sm:hidden">
            <div className="grid grid-cols-2 gap-3">
              {content.slice(0, 6).map((anime, index) => (
                <Link key={`mobile-${anime._id}-${index}`} to={createHindiAnimeDetailUrl(anime)}>
                  <div className="group cursor-pointer block">
                    <div className="relative overflow-hidden rounded-xl aspect-[2/3] bg-gray-800 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                      <LazyImage
                        src={getAnimaHDImageUrl(anime.poster)}
                        fallbackUrls={getAnimaHDImageUrls(anime.poster).slice(1)}
                        alt={anime.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      
                      {/* Subtle bottom gradient */}
                      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/60 to-transparent"></div>
                      
                      {showRanking && (
                        <div className={`absolute top-2 left-2 bg-gradient-to-r ${gradientClass} text-white text-sm font-bold px-3 py-1 rounded-full`}>
                          #{index + 1}
                        </div>
                      )}
                      
                      {/* Badges Container */}
                      <div className="absolute top-2 right-2 flex flex-col gap-1">
                        <LanguageBadge language={anime.language} />
                        <StatusBadge 
                          anime={{
                            createdTimestamp: anime.createdTimestamp,
                            dateAndTime: anime.dateAndTime,
                            status: anime.status,
                            episodes: anime.episodes
                          }}
                        />
                      </div>
                      
                      {/* Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-end justify-center">
                        <div className="text-center p-4">
                          <div className="flex items-center justify-center mb-2">
                            <svg className="w-4 h-4 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                            </svg>
                            <span className="text-white text-sm font-medium">
                              {anime.rating}
                            </span>
                          </div>
                          <p className="text-white text-xs line-clamp-3">
                            {anime.episodes} episodes • {anime.releaseYear}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Content Info */}
                    <div className="mt-3 px-1">
                      <h3 className="text-white text-sm font-semibold line-clamp-2 mb-2 leading-tight">
                        {anime.title}
                      </h3>
                      <div className="flex items-center justify-between text-xs text-gray-300">
                        <span className="bg-gray-700/50 px-2 py-1 rounded-md">{anime.releaseYear}</span>
                        <div className="flex items-center bg-yellow-500/20 px-2 py-1 rounded-md">
                          <svg className="w-3 h-3 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                          </svg>
                          <span className="text-yellow-400 font-medium">{anime.rating}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Desktop Slider Layout */}
          <div className="hidden sm:block">
            {/* Navigation Buttons */}
            {content.length > itemsPerView && (
              <>
                <button
                  onClick={prevSlide}
                  disabled={currentIndex === 0}
                  className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 disabled:opacity-30 disabled:cursor-not-allowed text-white p-2 rounded-full transition-all duration-200"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                
                <button
                  onClick={nextSlide}
                  disabled={currentIndex >= maxIndex}
                  className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-black/50 hover:bg-black/70 disabled:opacity-30 disabled:cursor-not-allowed text-white p-2 rounded-full transition-all duration-200"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </>
            )}

            {/* Content Grid */}
            <div className="overflow-hidden">
              <div 
                className="flex transition-transform duration-300 ease-in-out"
                style={{ transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)` }}
              >
                {content.map((anime, index) => (
                  <div
                    key={`desktop-${anime._id}-${index}`}
                    className="flex-shrink-0 px-2"
                    style={{ width: `${100 / itemsPerView}%` }}
                  >
                    <Link to={createHindiAnimeDetailUrl(anime)}>
                      <div className="group cursor-pointer">
                        <div className="relative mb-3 overflow-hidden rounded-lg bg-gray-800 aspect-[3/4]">
                          {showRanking && (
                            <div className="absolute top-2 left-2 z-10">
                              <div className={`bg-gradient-to-r ${gradientClass} text-white text-xs font-bold px-2 py-1 rounded`}>
                                #{index + 1}
                              </div>
                            </div>
                          )}
                          
                          <LazyImage
                            src={getAnimaHDImageUrl(anime.poster)}
                            fallbackUrls={getAnimaHDImageUrls(anime.poster)}
                            alt={anime.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                              <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M8 5v14l11-7z"/>
                              </svg>
                            </div>
                          </div>

                          <div className="absolute top-2 right-2 flex flex-col space-y-1">
                            <LanguageBadge language={anime.language} />
                            <StatusBadge 
                              anime={{
                                createdTimestamp: anime.createdTimestamp,
                                dateAndTime: anime.dateAndTime,
                                status: anime.status,
                                episodes: anime.episodes
                              }}
                            />
                          </div>

                          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/50 to-transparent p-3">
                            <div className="flex items-center space-x-2 text-xs text-gray-300">
                              <span className="flex items-center">
                                <svg className="w-3 h-3 mr-1 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                                </svg>
                                {anime.rating}
                              </span>
                              <span>•</span>
                              <span>{anime.releaseYear}</span>
                              <span>•</span>
                              <span>{anime.episodes} eps</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="space-y-1">
                          <h3 className="text-white text-sm font-medium line-clamp-2 group-hover:text-blue-400 transition-colors">
                            {anime.title}
                          </h3>
                          <div className="flex flex-wrap gap-1">
                            {anime.genre.slice(0, 2).map((g, idx) => (
                              <span key={idx} className="text-xs text-gray-400 bg-gray-800 px-2 py-1 rounded">
                                {g}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Pagination dots - only show on desktop */}
        {content.length > itemsPerView && (
          <div className="hidden sm:flex justify-center mt-6 space-x-2">
            {Array.from({ length: Math.ceil(content.length / itemsPerView) }).map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  Math.floor(currentIndex / itemsPerView) === index
                    ? `bg-gradient-to-r ${gradientClass}`
                    : 'bg-gray-600 hover:bg-gray-500'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default EnglishDubsSection;