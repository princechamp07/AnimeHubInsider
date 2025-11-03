import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Movie, TVShow } from '../services/tmdbApi';
import { getTMDBImageUrl } from '../services/tmdbApi';
import { createMovieDetailUrl, createTVShowDetailUrl, createAnimeDetailUrl } from '../utils/slugUtils';

interface ContentSectionProps {
  title: string;
  content: (Movie | TVShow)[];
  loading?: boolean;
  error?: string | null;
  autoSlide?: boolean;
  slideInterval?: number;
  contentType?: 'movie' | 'tv';
  isAnime?: boolean;
}

const ContentSection: React.FC<ContentSectionProps> = ({
  title,
  content,
  loading = false,
  error = null,
  autoSlide = false,
  slideInterval = 5000,
  contentType = 'movie',
  isAnime = false
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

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

  const getTitle = (item: Movie | TVShow): string => {
    if ('title' in item) {
      return item.title; // Movie
    } else {
      return item.name; // TV Show
    }
  };

  const getReleaseDate = (item: Movie | TVShow): string => {
    if ('release_date' in item) {
      return item.release_date; // Movie
    } else {
      return item.first_air_date; // TV Show
    }
  };

  const getYear = (item: Movie | TVShow): string => {
    const date = getReleaseDate(item);
    return date ? new Date(date).getFullYear().toString() : 'N/A';
  };

  const getNavigationPath = (item: Movie | TVShow): string => {
    if (isAnime) {
      // For anime content, use the title/name for the URL
      const title = 'title' in item ? item.title : item.name;
      return createAnimeDetailUrl(title, item.id);
    } else if ('title' in item) {
      return createMovieDetailUrl(item.title, item.id); // Movie
    } else {
      return createTVShowDetailUrl(item.name, item.id); // TV Show
    }
  };

  if (loading) {
    return (
      <section className="py-8">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold text-white mb-6">{title}</h2>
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
          <h2 className="text-2xl font-bold text-white mb-6">{title}</h2>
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
          <h2 className="text-2xl font-bold text-white mb-6">{title}</h2>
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
        <h2 className="text-2xl font-bold text-white mb-6">{title}</h2>
        
        <div 
          className="relative"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Mobile Grid Layout */}
          <div className="block sm:hidden">
            <div className="grid grid-cols-2 gap-3">
              {content.slice(0, 6).map((item, index) => (
                <div key={`${contentType}-${item.id}-${index}`}>
                  <Link to={getNavigationPath(item)} className="group cursor-pointer block">
                    <div className="relative overflow-hidden rounded-lg aspect-[2/3] bg-gray-800">
                      {item.poster_path ? (
                        <img
                          src={item.poster_path.startsWith('http') ? item.poster_path : getTMDBImageUrl(item.poster_path, 'w500')}
                          alt={getTitle(item)}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-700">
                          <span className="text-gray-400 text-sm">No Image</span>
                        </div>
                      )}
                      
                      {/* Overlay */}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/60 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <div className="text-center p-4">
                          <div className="flex items-center justify-center mb-2">
                            <svg className="w-4 h-4 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                            </svg>
                            <span className="text-white text-sm font-medium">
                              {item.vote_average.toFixed(1)}
                            </span>
                          </div>
                          <p className="text-white text-xs line-clamp-3">
                            {item.overview || 'No description available'}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Content Info */}
                    <div className="mt-2">
                      <h3 className="text-white text-sm font-medium line-clamp-2 mb-1">
                        {getTitle(item)}
                      </h3>
                      <div className="flex items-center justify-between text-xs text-gray-400">
                        <span>{getYear(item)}</span>
                        <div className="flex items-center">
                          <svg className="w-3 h-3 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                          </svg>
                          <span>{item.vote_average.toFixed(1)}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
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
                {content.map((item, index) => (
                  <div
                    key={`${contentType}-${item.id}-${index}`}
                    className="flex-shrink-0 px-2"
                    style={{ width: `${100 / itemsPerView}%` }}
                  >
                    <Link to={getNavigationPath(item)} className="group cursor-pointer block">
                      <div className="relative overflow-hidden rounded-lg aspect-[2/3] bg-gray-800">
                        {item.poster_path ? (
                          <img
                            src={item.poster_path.startsWith('http') ? item.poster_path : getTMDBImageUrl(item.poster_path, 'w500')}
                            alt={getTitle(item)}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-700">
                            <span className="text-gray-400 text-sm">No Image</span>
                          </div>
                        )}
                        
                        {/* Overlay */}
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/60 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                          <div className="text-center p-4">
                            <div className="flex items-center justify-center mb-2">
                              <svg className="w-4 h-4 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                              </svg>
                              <span className="text-white text-sm font-medium">
                                {item.vote_average.toFixed(1)}
                              </span>
                            </div>
                            <p className="text-white text-xs line-clamp-3">
                              {item.overview || 'No description available'}
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      {/* Content Info */}
                      <div className="mt-2">
                        <h3 className="text-white text-sm font-medium line-clamp-2 mb-1">
                          {getTitle(item)}
                        </h3>
                        <div className="flex items-center justify-between text-xs text-gray-400">
                          <span>{getYear(item)}</span>
                          <div className="flex items-center">
                            <svg className="w-3 h-3 text-yellow-400 mr-1" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                            </svg>
                            <span>{item.vote_average.toFixed(1)}</span>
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
                    index === currentIndex ? 'bg-blue-500' : 'bg-gray-600 hover:bg-gray-500'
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

export default ContentSection;