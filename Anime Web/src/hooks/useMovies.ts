import { useState, useEffect } from 'react';
import type { Movie, TMDBResponse } from '../services/tmdbApi';
import { 
  getPopularMovies, 
  getTopRatedMovies, 
  getNowPlayingMovies, 
  getUpcomingMovies,
  searchMovies 
} from '../services/tmdbApi';

export type MovieCategory = 'popular' | 'top_rated' | 'now_playing' | 'upcoming';

interface UseMoviesState {
  movies: Movie[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  currentPage: number;
  totalPages: number;
}

interface UseMoviesReturn extends UseMoviesState {
  fetchMovies: (category: MovieCategory, page?: number) => Promise<void>;
  searchMoviesData: (query: string, page?: number) => Promise<void>;
  loadMore: () => Promise<void>;
  reset: () => void;
}

export const useMovies = (initialCategory: MovieCategory = 'popular'): UseMoviesReturn => {
  const [state, setState] = useState<UseMoviesState>({
    movies: [],
    loading: false,
    error: null,
    hasMore: true,
    currentPage: 0,
    totalPages: 0,
  });

  const [currentCategory, setCurrentCategory] = useState<MovieCategory>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const fetchMovies = async (category: MovieCategory, page: number = 1) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      let response: TMDBResponse;
      
      switch (category) {
        case 'popular':
          response = await getPopularMovies(page);
          break;
        case 'top_rated':
          response = await getTopRatedMovies(page);
          break;
        case 'now_playing':
          response = await getNowPlayingMovies(page);
          break;
        case 'upcoming':
          response = await getUpcomingMovies(page);
          break;
        default:
          response = await getPopularMovies(page);
      }

      setState(prev => ({
        ...prev,
        movies: page === 1 ? response.results : [...prev.movies, ...response.results],
        loading: false,
        hasMore: page < response.total_pages,
        currentPage: response.page,
        totalPages: response.total_pages,
      }));

      setCurrentCategory(category);
      setSearchQuery('');
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch movies',
      }));
    }
  };

  const searchMoviesData = async (query: string, page: number = 1) => {
    if (!query.trim()) return;
    
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const response = await searchMovies(query, page);
      
      setState(prev => ({
        ...prev,
        movies: page === 1 ? response.results : [...prev.movies, ...response.results],
        loading: false,
        hasMore: page < response.total_pages,
        currentPage: response.page,
        totalPages: response.total_pages,
      }));

      setSearchQuery(query);
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to search movies',
      }));
    }
  };

  const loadMore = async () => {
    if (state.loading || !state.hasMore) return;
    
    const nextPage = state.currentPage + 1;
    
    if (searchQuery) {
      await searchMoviesData(searchQuery, nextPage);
    } else {
      await fetchMovies(currentCategory, nextPage);
    }
  };

  const reset = () => {
    setState({
      movies: [],
      loading: false,
      error: null,
      hasMore: true,
      currentPage: 0,
      totalPages: 0,
    });
    setSearchQuery('');
  };

  // Initial fetch
  useEffect(() => {
    fetchMovies(initialCategory);
  }, [initialCategory]);

  return {
    ...state,
    fetchMovies,
    searchMoviesData,
    loadMore,
    reset,
  };
};

// Hook for fetching a specific category of movies
export const useMoviesByCategory = (category: MovieCategory) => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCategoryMovies = async () => {
      setLoading(true);
      setError(null);
      
      try {
        let response: TMDBResponse;
        
        switch (category) {
          case 'popular':
            response = await getPopularMovies();
            break;
          case 'top_rated':
            response = await getTopRatedMovies();
            break;
          case 'now_playing':
            response = await getNowPlayingMovies();
            break;
          case 'upcoming':
            response = await getUpcomingMovies();
            break;
          default:
            response = await getPopularMovies();
        }

        setMovies(response.results);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch movies');
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryMovies();
  }, [category]);

  return { movies, loading, error };
};