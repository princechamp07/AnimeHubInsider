import { useState, useEffect, useCallback } from 'react';
import {
  getTrendingAnime,
  getPopularAnime,
  getAnimeDetails,
  searchAnime,
  type Anime,
  type AnimeResponse,
  type AnimeDetailResponse,
  type PageInfo
} from '../services/anilistApi';

// Generic hook for API calls with loading and error states
export function useApiCall<T>(
  apiCall: () => Promise<T>,
  dependencies: unknown[] = []
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await apiCall();
        if (isMounted) {
          setData(result);
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'An error occurred');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, dependencies);

  return { data, loading, error };
}

// Hook for trending anime
export function useTrendingAnime(page: number = 1, perPage: number = 20) {
  return useApiCall<AnimeResponse>(
    () => getTrendingAnime(page, perPage),
    [page, perPage]
  );
}

// Hook for popular anime
export function usePopularAnime(page: number = 1, perPage: number = 20) {
  return useApiCall<AnimeResponse>(
    () => getPopularAnime(page, perPage),
    [page, perPage]
  );
}

// Hook for anime details
export function useAnimeDetails(id: number | null) {
  return useApiCall<AnimeDetailResponse>(
    () => {
      if (!id) throw new Error('No anime ID provided');
      return getAnimeDetails(id);
    },
    [id]
  );
}

// Hook for anime search with manual trigger
export function useAnimeSearch() {
  const [data, setData] = useState<AnimeResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(async (
    searchTerm?: string,
    page: number = 1,
    perPage: number = 20,
    filters?: {
      genre?: string;
      year?: number;
      status?: string;
      format?: string;
    }
  ) => {
    try {
      setLoading(true);
      setError(null);
      const result = await searchAnime(
        searchTerm,
        page,
        perPage,
        filters?.genre,
        filters?.year,
        filters?.status,
        filters?.format
      );
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, search, reset };
}

// Hook for paginated data
export function usePaginatedAnime(
  fetchFunction: (page: number, perPage: number) => Promise<AnimeResponse>,
  perPage: number = 20
) {
  const [currentPage, setCurrentPage] = useState(1);
  const [allAnime, setAllAnime] = useState<Anime[]>([]);
  const [pageInfo, setPageInfo] = useState<PageInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasInitialized, setHasInitialized] = useState(false);

  const loadPage = async (page: number, append: boolean = false) => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await fetchFunction(page, perPage);
      
      if (append) {
        setAllAnime(prev => [...prev, ...result.Page.media]);
      } else {
        setAllAnime(result.Page.media);
      }
      
      setPageInfo(result.Page.pageInfo);
      setCurrentPage(page);
      setHasInitialized(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load anime');
    } finally {
      setLoading(false);
    }
  };

  const loadMore = () => {
    if (pageInfo?.hasNextPage && !loading) {
      loadPage(currentPage + 1, true);
    }
  };

  const refresh = () => {
    setAllAnime([]);
    setCurrentPage(1);
    setHasInitialized(false);
    loadPage(1, false);
  };

  // Load initial page
  useEffect(() => {
    if (!hasInitialized) {
      loadPage(1, false);
    }
  }, [hasInitialized]);

  return {
    anime: allAnime,
    pageInfo,
    loading,
    error,
    loadMore,
    refresh,
    hasMore: pageInfo?.hasNextPage || false
  };
}

// Hook for debouncing values
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// Hook for infinite scroll
export function useInfiniteScroll(
  callback: () => void,
  hasMore: boolean,
  loading: boolean
) {
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop
        >= document.documentElement.offsetHeight - 1000 &&
        hasMore &&
        !loading
      ) {
        callback();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [callback, hasMore, loading]);
}