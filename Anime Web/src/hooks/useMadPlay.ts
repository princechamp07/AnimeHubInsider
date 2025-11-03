import { useState, useEffect } from 'react';
import type { MadPlayMovie, MadPlayTVShow, MadPlayResponse } from '../services/madplayApi';
import { 
  getLatestMovies, 
  getLatestTVShows,
  getMadPlayContent,
  convertMadPlayMovieToTMDB,
  convertMadPlayTVShowToTMDB
} from '../services/madplayApi';

export type MadPlayContentType = 'latestMovie' | 'latestTv';

interface UseMadPlayState<T> {
  content: T[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  currentPage: number;
  totalPages: number;
}

interface UseMadPlayReturn<T> extends UseMadPlayState<T> {
  fetchContent: (type: MadPlayContentType, page?: number, language?: string) => Promise<void>;
  loadMore: () => Promise<void>;
  reset: () => void;
}

// Generic hook for MadPlay content
export const useMadPlay = <T = MadPlayMovie | MadPlayTVShow>(
  initialType: MadPlayContentType = 'latestMovie'
): UseMadPlayReturn<T> => {
  const [state, setState] = useState<UseMadPlayState<T>>({
    content: [],
    loading: false,
    error: null,
    hasMore: true,
    currentPage: 0,
    totalPages: 0,
  });

  const [currentType, setCurrentType] = useState<MadPlayContentType>(initialType);
  const [currentLanguage, setCurrentLanguage] = useState<string>('en-US');

  const fetchContent = async (
    type: MadPlayContentType, 
    page: number = 1, 
    language: string = 'en-US'
  ) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const response = await getMadPlayContent(type, page, language) as MadPlayResponse<T>;

      setState(prev => ({
        ...prev,
        content: page === 1 ? response.results : [...prev.content, ...response.results],
        loading: false,
        hasMore: response.total_pages ? page < response.total_pages : false,
        currentPage: response.page,
        totalPages: response.total_pages || 1,
      }));

      setCurrentType(type);
      setCurrentLanguage(language);
    } catch (error) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch content from MadPlay',
      }));
    }
  };

  const loadMore = async () => {
    if (state.loading || !state.hasMore) return;
    
    const nextPage = state.currentPage + 1;
    await fetchContent(currentType, nextPage, currentLanguage);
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
    fetchContent(initialType);
  }, [initialType]);

  return {
    ...state,
    fetchContent,
    loadMore,
    reset,
  };
};

// Specific hook for latest movies
export const useMadPlayMovies = () => {
  const [movies, setMovies] = useState<MadPlayMovie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLatestMovies = async (page: number = 1, language: string = 'en-US') => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await getLatestMovies(page, language);
      setMovies(page === 1 ? response.results : prev => [...prev, ...response.results]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch latest movies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLatestMovies();
  }, []);

  return { 
    movies, 
    loading, 
    error, 
    fetchLatestMovies,
    // Convert to TMDB format for compatibility
    tmdbMovies: movies.map(convertMadPlayMovieToTMDB)
  };
};

// Specific hook for latest TV shows
export const useMadPlayTVShows = () => {
  const [tvShows, setTVShows] = useState<MadPlayTVShow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLatestTVShows = async (page: number = 1, language: string = 'en-US') => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await getLatestTVShows(page, language);
      setTVShows(page === 1 ? response.results : prev => [...prev, ...response.results]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch latest TV shows');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLatestTVShows();
  }, []);

  return { 
    tvShows, 
    loading, 
    error, 
    fetchLatestTVShows,
    // Convert to TMDB format for compatibility
    tmdbTVShows: tvShows.map(convertMadPlayTVShowToTMDB)
  };
};

// Combined hook for both movies and TV shows
export const useMadPlayContent = () => {
  const { movies, loading: moviesLoading, error: moviesError, fetchLatestMovies } = useMadPlayMovies();
  const { tvShows, loading: tvLoading, error: tvError, fetchLatestTVShows } = useMadPlayTVShows();

  const loading = moviesLoading || tvLoading;
  const error = moviesError || tvError;

  const refreshAll = async (language: string = 'en-US') => {
    await Promise.all([
      fetchLatestMovies(1, language),
      fetchLatestTVShows(1, language)
    ]);
  };

  return {
    movies,
    tvShows,
    loading,
    error,
    refreshAll,
    fetchLatestMovies,
    fetchLatestTVShows
  };
};