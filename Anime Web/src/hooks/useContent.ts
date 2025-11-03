import { useState, useEffect } from 'react';
import type { Movie, TVShow, TMDBResponse } from '../services/tmdbApi';
import { 
  // Movies
  getPopularMovies, 
  getTopRatedMovies, 
  getNowPlayingMovies, 
  getUpcomingMovies,
  getTrendingMovies,
  // TV Shows
  getPopularTVShows,
  getTopRatedTVShows,
  getAiringTodayTVShows,
  getOnTheAirTVShows,
  getTrendingTVShows,
  // Streaming Platforms
  getMoviesByProvider,
  getTVShowsByProvider,
  getNetflixContent,
  getPrimeVideoContent,
  // Specialized Content
  getKoreanDramas,
  getAnimeContent,
  STREAMING_PROVIDERS
} from '../services/tmdbApi';
import { 
  getLatestMovies, 
  getLatestTVShows, 
  convertMadPlayResponseToTMDB, 
  convertMadPlayMovieToTMDB, 
  convertMadPlayTVShowToTMDB 
} from '../services/madplayApi';

export type ContentType = 'movie' | 'tv';
export type MovieCategory = 'popular' | 'top_rated' | 'now_playing' | 'upcoming' | 'trending' | 'latest';
export type TVCategory = 'popular' | 'top_rated' | 'airing_today' | 'on_the_air' | 'trending' | 'latest';
export type StreamingProvider = keyof typeof STREAMING_PROVIDERS;
export type SpecializedContent = 'korean_dramas' | 'anime';

interface UseContentState<T> {
  content: T[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  currentPage: number;
  totalPages: number;
}

interface UseContentReturn<T> extends UseContentState<T> {
  fetchContent: (category: string, page?: number) => Promise<void>;
  loadMore: () => Promise<void>;
  reset: () => void;
}

// Generic content hook
export const useContent = <T extends Movie | TVShow>(
  contentType: ContentType,
  initialCategory: string = 'popular'
): UseContentReturn<T> => {
  const [state, setState] = useState<UseContentState<T>>({
    content: [],
    loading: false,
    error: null,
    hasMore: true,
    currentPage: 0,
    totalPages: 0,
  });

  const [currentCategory, setCurrentCategory] = useState<string>(initialCategory);

  const fetchContent = async (category: string, page: number = 1) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      let response: TMDBResponse<T>;
      
      if (contentType === 'movie') {
        response = await fetchMovieContent(category, page) as TMDBResponse<T>;
      } else {
        response = await fetchTVContent(category, page) as TMDBResponse<T>;
      }

      setState(prev => ({
        ...prev,
        content: page === 1 ? response.results : [...prev.content, ...response.results],
        loading: false,
        hasMore: page < response.total_pages,
        currentPage: response.page,
        totalPages: response.total_pages,
      }));

      setCurrentCategory(category);
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : `Failed to fetch ${contentType} content`,
      }));
    }
  };

  const fetchMovieContent = async (category: string, page: number): Promise<TMDBResponse<Movie>> => {
    switch (category) {
      case 'popular':
        return await getPopularMovies(page);
      case 'top_rated':
        return await getTopRatedMovies(page);
      case 'now_playing':
        return await getNowPlayingMovies(page);
      case 'upcoming':
        return await getUpcomingMovies(page);
      case 'trending':
        return await getTrendingMovies('week', page);
      case 'latest': {
        const madPlayResponse = await getLatestMovies(page);
        return convertMadPlayResponseToTMDB(madPlayResponse, convertMadPlayMovieToTMDB);
      }
      case 'netflix': {
        const netflixContent = await getNetflixContent(page);
        return netflixContent.movies;
      }
      case 'prime_video': {
        const primeContent = await getPrimeVideoContent(page);
        return primeContent.movies;
      }
      default:
        return await getPopularMovies(page);
    }
  };

  const fetchTVContent = async (category: string, page: number): Promise<TMDBResponse<TVShow>> => {
    switch (category) {
      case 'popular':
        return await getPopularTVShows(page);
      case 'top_rated':
        return await getTopRatedTVShows(page);
      case 'airing_today':
        return await getAiringTodayTVShows(page);
      case 'on_the_air':
        return await getOnTheAirTVShows(page);
      case 'trending':
        return await getTrendingTVShows('week', page);
      case 'latest': {
        const madPlayResponse = await getLatestTVShows(page);
        return convertMadPlayResponseToTMDB(madPlayResponse, convertMadPlayTVShowToTMDB);
      }
      case 'korean_dramas':
        return await getKoreanDramas(page);
      case 'anime':
        return await getAnimeContent(page);
      case 'netflix': {
        const netflixContent = await getNetflixContent(page);
        return netflixContent.tvShows;
      }
      case 'prime_video': {
        const primeContent = await getPrimeVideoContent(page);
        return primeContent.tvShows;
      }
      default:
        return await getPopularTVShows(page);
    }
  };

  const loadMore = async () => {
    if (state.loading || !state.hasMore) return;
    
    const nextPage = state.currentPage + 1;
    await fetchContent(currentCategory, nextPage);
  };

  const reset = () => {
    setState({
      content: [],
      loading: false,
      error: null,
      hasMore: true,
      currentPage: 0,
      totalPages: 0,
    });
  };

  // Initial fetch
  useEffect(() => {
    fetchContent(initialCategory);
  }, [initialCategory, contentType]);

  return {
    ...state,
    fetchContent,
    loadMore,
    reset,
  };
};

// Specialized hooks for different content types
export const useMovieContent = (category: MovieCategory = 'popular') => {
  return useContent<Movie>('movie', category);
};

export const useTVContent = (category: TVCategory | SpecializedContent = 'popular') => {
  return useContent<TVShow>('tv', category);
};

// Hook for streaming platform content
export const useStreamingContent = (provider: StreamingProvider, contentType: ContentType = 'movie') => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [tvShows, setTVShows] = useState<TVShow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStreamingContent = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const providerId = STREAMING_PROVIDERS[provider];
        
        if (contentType === 'movie') {
          const response = await getMoviesByProvider(providerId);
          setMovies(response.results);
        } else {
          const response = await getTVShowsByProvider(providerId);
          setTVShows(response.results);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : `Failed to fetch ${provider} content`);
      } finally {
        setLoading(false);
      }
    };

    fetchStreamingContent();
  }, [provider, contentType]);

  return { movies, tvShows, loading, error };
};

// Hook for trending content (both movies and TV shows)
export const useTrendingContent = (timeWindow: 'day' | 'week' = 'week') => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [tvShows, setTVShows] = useState<TVShow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTrendingContent = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const [moviesResponse, tvResponse] = await Promise.all([
          getTrendingMovies(timeWindow),
          getTrendingTVShows(timeWindow)
        ]);
        
        setMovies(moviesResponse.results);
        setTVShows(tvResponse.results);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch trending content');
      } finally {
        setLoading(false);
      }
    };

    fetchTrendingContent();
  }, [timeWindow]);

  return { movies, tvShows, loading, error };
};

// Hook for specialized content
export const useSpecializedContent = (type: SpecializedContent) => {
  const [content, setContent] = useState<TVShow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSpecializedContent = async () => {
      setLoading(true);
      setError(null);
      
      try {
        let response: TMDBResponse<TVShow>;
        
        switch (type) {
          case 'korean_dramas':
            response = await getKoreanDramas();
            break;
          case 'anime':
            response = await getAnimeContent();
            break;
          default:
            response = await getPopularTVShows();
        }
        
        setContent(response.results);
      } catch (err) {
        setError(err instanceof Error ? err.message : `Failed to fetch ${type} content`);
      } finally {
        setLoading(false);
      }
    };

    fetchSpecializedContent();
  }, [type]);

  return { content, loading, error };
};