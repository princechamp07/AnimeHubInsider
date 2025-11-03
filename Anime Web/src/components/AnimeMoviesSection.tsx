import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LazyImage from './LazyImage';
import LanguageBadge from './LanguageBadge';
import StatusBadge from './StatusBadge';
import { getAnimaHDImageUrl, getAnimaHDImageUrls } from '../services/animahdApi';
import { useAnimeMovies } from '../hooks/useAnimaHD';

interface AnimeMoviesSectionProps {
  title?: string;
  subtitle?: string;
  autoSlide?: boolean;
  slideInterval?: number;
  showRanking?: boolean;
  color?: string;
}

const AnimeMoviesSection: React.FC<AnimeMoviesSectionProps> = ({
  title = "🎬 Anime Movies",
  subtitle = "Latest and popular anime movies collection",
  autoSlide = false,
  slideInterval = 5000,
  showRanking = false,
  color = 'red'
}) => {
  const { data: content, loading, error } = useAnimeMovies();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Function to create Hindi anime detail URL
  const createHindiAnimeDetailUrl = (anime: { url?: string; movieId?: string; title: string }) => {
    const slug = anime.url || anime.movieId || anime.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return `/hindi-anime/${slug}`;
  };

  const itemsPerView = 6;
  const maxIndex = Math.max(0, content.length - itemsPerView);

  // Auto-slide functionality
  useEffect(() => {
    if (!autoSlide || isHovered || content.length <= itemsPerView) return;

    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev >= maxIndex ? 0 : prev + 1));
    }, slideInterval);

    return () => clearInterval(interval);
  }, [autoSlide, isHovered, maxIndex, slideInterval, content.length]);

  const nextSlide = () => {
    setCurrentIndex(prev => Math.min(prev + 1, maxIndex));
  };

  const prevSlide = () => {
    setCurrentIndex(prev => Math.max(prev - 1, 0));
  };

  const getColorClasses = (color: string) => {
    const colorMap = {
      purple: {
        gradient: 'from-purple-600 to-pink-600',
        badge: 'bg-purple-600',
        border: 'border-purple-500',
        text: 'text-purple-400'
      },
      blue: {
        gradient: 'from-blue-600 to-cyan-600',
        badge: 'bg-blue-600',
        border: 'border-blue-500',
        text: 'text-blue-400'
      },
      green: {
        gradient: 'from-green-600 to-emerald-600',
        badge: 'bg-green-600',
        border: 'border-green-500',
        text: 'text-green-400'
      },
      red: {
        gradient: 'from-red-600 to-rose-600',
        badge: 'bg-red-600',
        border: 'border-red-500',
        text: 'text-red-400'
      },
      orange: {
        gradient: 'from-orange-600 to-amber-600',
        badge: 'bg-orange-600',
        border: 'border-orange-500',
        text: 'text-orange-400'
      }
    };
    return colorMap[color as keyof typeof colorMap] || colorMap.red;
  };

  const colors = getColorClasses(color);

  if (loading) {
    return (
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white">{title}</h2>
            {subtitle && (
              <p className="text-gray-400 mt-2">{subtitle}</p>
            )}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="bg-gray-700 aspect-[2/3] rounded-lg mb-2"></div>
                <div className="bg-gray-700 h-4 rounded mb-1"></div>
                <div className="bg-gray-700 h-3 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white">{title}</h2>
            {subtitle && (
              <p className="text-gray-400 mt-2">{subtitle}</p>
            )}
          </div>
          <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4">
            <p className="text-red-400">Error loading content: {error}</p>
          </div>
        </div>
      </section>
    );
  }

  if (!content || content.length === 0) {
    return (
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white">{title}</h2>
            {subtitle && (
              <p className="text-gray-400 mt-2">{subtitle}</p>
            )}
          </div>
          <div className="bg-gray-800/50 rounded-lg p-8 text-center">
            <p className="text-gray-400">No content available</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-8">
      <div className="container mx-auto px-4">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white">{title}</h2>
          {subtitle && (
            <p className="text-gray-400 mt-2">{subtitle}</p>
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
                        <div className={`absolute top-2 left-2 bg-gradient-to-r ${colors.gradient} text-white text-sm font-bold px-3 py-1 rounded-full`}>
                          #{index + 1}
                        </div>
                      )}
                      
                      {/* Badges Container */}
                      <div className="absolute top-2 right-2 flex flex-col gap-1">
                        <LanguageBadge language={anime.language} />
                        <StatusBadge anime={anime} />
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
                            <div className={`absolute top-2 left-2 bg-gradient-to-r ${colors.gradient} text-white text-sm font-bold px-3 py-1 rounded-full`}>
                              #{index + 1}
                            </div>
                          )}
                          
                          {/* Badges Container */}
                          <div className="absolute top-2 right-2 flex flex-col gap-1">
                            <LanguageBadge language={anime.language} />
                            <StatusBadge anime={anime} />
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
                        <div className="mt-2">
                          <h3 className="text-white text-sm font-medium line-clamp-2 mb-1">
                            {anime.title}
                          </h3>
                          <div className="flex items-center justify-between text-xs text-gray-400">
                            <span>{anime.releaseYear}</span>
                            <div className="flex items-center">
                              <svg className="w-3 h-3 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                              </svg>
                              <span>{anime.rating}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Slide Indicators - Desktop only */}
          {content.length > itemsPerView && (
            <div className="hidden sm:flex justify-center mt-4 space-x-2">
              {Array.from({ length: maxIndex + 1 }).map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-2 h-2 rounded-full transition-all duration-200 ${
                    index === currentIndex ? `bg-${color}-500` : 'bg-gray-600 hover:bg-gray-500'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default AnimeMoviesSection;