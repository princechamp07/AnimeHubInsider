import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useMovieContent } from '../hooks/useContent';
import { getTMDBImageUrl } from '../services/tmdbApi';
import { createMovieDetailUrl } from '../utils/slugUtils';

interface MoviesSectionProps {
  title?: string;
  category?: 'popular' | 'top_rated' | 'now_playing' | 'upcoming' | 'latest';
  autoSlide?: boolean;
  autoSlideInterval?: number;
}

const MoviesSection: React.FC<MoviesSectionProps> = ({ 
  title = "Popular Movies",
  category = 'popular',
  autoSlide = true,
  autoSlideInterval = 4000
}) => {
  const { content: movies, loading, error } = useMovieContent(category);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [itemsPerView, setItemsPerView] = useState(4);

  // Update items per view based on screen size
  useEffect(() => {
    const updateItemsPerView = () => {
      if (window.innerWidth < 640) { // sm breakpoint
        setItemsPerView(2); // Show 2 items on mobile for grid
      } else if (window.innerWidth < 768) { // md breakpoint
        setItemsPerView(2);
      } else if (window.innerWidth < 1024) { // lg breakpoint
        setItemsPerView(3);
      } else {
        setItemsPerView(4);
      }
    };

    updateItemsPerView();
    window.addEventListener('resize', updateItemsPerView);
    return () => window.removeEventListener('resize', updateItemsPerView);
  }, []);

  const maxIndex = Math.max(0, movies.length - Math.floor(itemsPerView));

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex >= maxIndex ? 0 : prevIndex + 1
    );
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? maxIndex : prevIndex - 1
    );
  };

  // Auto-slide functionality
  useEffect(() => {
    if (!autoSlide || loading || movies.length <= Math.floor(itemsPerView) || isHovered) {
      return;
    }

    const interval = setInterval(() => {
      nextSlide();
    }, autoSlideInterval);

    return () => clearInterval(interval);
  }, [autoSlide, autoSlideInterval, loading, movies.length, itemsPerView, isHovered, maxIndex]);

  if (loading) {
    return (
      <section className="py-8 sm:py-12 lg:py-16 px-4 sm:px-6 lg:px-8 bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6 sm:mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">{title}</h2>
            <div className="flex space-x-2">
              <div className="w-10 h-10 bg-gray-700 rounded-full animate-pulse"></div>
              <div className="w-10 h-10 bg-gray-700 rounded-full animate-pulse"></div>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="bg-gray-800 rounded-lg overflow-hidden shadow-lg">
                  <div className="bg-gray-700 aspect-[2/3]"></div>
                  <div className="p-3 sm:p-4">
                    <div className="h-10 sm:h-12 mb-2">
                      <div className="h-3 sm:h-4 bg-gray-700 rounded mb-1"></div>
                      <div className="h-3 sm:h-4 bg-gray-700 rounded w-3/4"></div>
                    </div>
                    <div className="flex justify-between">
                      <div className="h-2 sm:h-3 bg-gray-700 rounded w-12"></div>
                      <div className="h-2 sm:h-3 bg-gray-700 rounded w-16"></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-8 sm:py-12 lg:py-16 px-4 sm:px-6 lg:px-8 bg-gray-900">
        <div className="max-w-7xl mx-auto text-center py-8 sm:py-12">
          <p className="text-red-400 text-base sm:text-lg">Failed to load movies: {error}</p>
        </div>
      </section>
    );
  }

  if (!movies || movies.length === 0) {
    return (
      <section className="py-8 sm:py-12 lg:py-16 px-4 sm:px-6 lg:px-8 bg-gray-900">
        <div className="max-w-7xl mx-auto text-center py-8 sm:py-12">
          <p className="text-gray-400 text-base sm:text-lg">No movies available at the moment.</p>
        </div>
      </section>
    );
  }

  return (
    <section 
      className="py-8 sm:py-12 lg:py-16 px-4 sm:px-6 lg:px-8 bg-gray-900"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">{title}</h2>
          {movies.length > Math.floor(itemsPerView) && (
            <div className="hidden sm:flex space-x-2">
              <button
                onClick={prevSlide}
                className="p-2 rounded-full bg-gray-800 hover:bg-gray-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={movies.length <= Math.floor(itemsPerView)}
              >
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                onClick={nextSlide}
                className="p-2 rounded-full bg-gray-800 hover:bg-gray-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={movies.length <= Math.floor(itemsPerView)}
              >
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}
        </div>

        {/* Mobile Grid Layout */}
        <div className="block sm:hidden">
          <div className="grid grid-cols-2 gap-3">
            {movies.slice(0, 6).map((movie) => (
              <div key={movie.id}>
                <Link to={createMovieDetailUrl(movie.title, movie.id)} className="block">
                  <div className="movie-card group bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 cursor-pointer">
                    {/* Movie Poster */}
                    <div className="relative aspect-[2/3] bg-gradient-to-br from-blue-900/20 to-purple-900/20 overflow-hidden">
                      <img
                        src={getTMDBImageUrl(movie.poster_path, 'w500')}
                        alt={movie.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = '/api/placeholder/300/450';
                        }}
                      />
                      
                      {/* Hover overlay */}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <button className="bg-white/20 backdrop-blur-sm rounded-full p-3 hover:bg-white/30 transition-colors duration-200">
                          <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z"/>
                          </svg>
                        </button>
                      </div>

                      {/* Rating badge */}
                      {movie.vote_average > 0 && (
                        <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm rounded px-2 py-1">
                          <span className="text-yellow-400 text-sm font-medium">★ {movie.vote_average.toFixed(1)}</span>
                        </div>
                      )}
                    </div>

                    {/* Movie Info */}
                    <div className="p-3 sm:p-4">
                      <div className="h-10 sm:h-12 mb-2">
                        <h3 className="text-white font-semibold text-sm sm:text-base line-clamp-2 group-hover:text-blue-400 transition-colors duration-200">
                          {movie.title}
                        </h3>
                      </div>
                      <div className="flex items-center justify-between text-xs sm:text-sm text-gray-400">
                        <span>{movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A'}</span>
                        <span className="truncate ml-2">
                          {movie.genre_ids && movie.genre_ids.length > 0 ? 'Movie' : 'Movie'}
                        </span>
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
          <div className="relative overflow-hidden">
            <div 
              className="flex transition-transform duration-300 ease-in-out gap-3 sm:gap-4"
              style={{ transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)` }}
            >
              {movies.map((movie) => (
                <div 
                  key={movie.id} 
                  className="flex-shrink-0"
                  style={{ 
                    width: `${100 / itemsPerView}%`
                  }}
                >
                  <Link to={createMovieDetailUrl(movie.title, movie.id)} className="block">
                    <div className="movie-card group bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 cursor-pointer">
                      {/* Movie Poster */}
                      <div className="relative aspect-[2/3] bg-gradient-to-br from-blue-900/20 to-purple-900/20 overflow-hidden">
                        <img
                          src={getTMDBImageUrl(movie.poster_path, 'w500')}
                          alt={movie.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = '/api/placeholder/300/450';
                          }}
                        />
                        
                        {/* Hover overlay */}
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                          <button className="bg-white/20 backdrop-blur-sm rounded-full p-3 hover:bg-white/30 transition-colors duration-200">
                            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M8 5v14l11-7z"/>
                            </svg>
                          </button>
                        </div>

                        {/* Rating badge */}
                        {movie.vote_average > 0 && (
                          <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm rounded px-2 py-1">
                            <span className="text-yellow-400 text-sm font-medium">★ {movie.vote_average.toFixed(1)}</span>
                          </div>
                        )}
                      </div>

                      {/* Movie Info */}
                      <div className="p-3 sm:p-4">
                        <div className="h-10 sm:h-12 mb-2">
                          <h3 className="text-white font-semibold text-sm sm:text-base line-clamp-2 group-hover:text-blue-400 transition-colors duration-200">
                            {movie.title}
                          </h3>
                        </div>
                        <div className="flex items-center justify-between text-xs sm:text-sm text-gray-400">
                          <span>{movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A'}</span>
                          <span className="truncate ml-2">
                            {movie.genre_ids && movie.genre_ids.length > 0 ? 'Movie' : 'Movie'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Dots indicator - Desktop only */}
        {movies.length > Math.floor(itemsPerView) && (
          <div className="hidden sm:flex justify-center mt-6 sm:mt-8 space-x-2">
            {Array.from({ length: Math.ceil(movies.length / Math.floor(itemsPerView)) }).map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(Math.min(index * Math.floor(itemsPerView), maxIndex))}
                className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full transition-colors duration-200 ${
                  Math.floor(currentIndex / Math.floor(itemsPerView)) === index ? 'bg-white' : 'bg-gray-600'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default MoviesSection;