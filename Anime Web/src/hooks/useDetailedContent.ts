import { useState, useEffect } from 'react';
import type { 
  MovieDetails, 
  TVShowDetails, 
  Credits, 
  VideosResponse, 
  Movie, 
  TVShow 
} from '../services/tmdbApi';
import {
  getMovieDetails,
  getTVShowDetails,
  getMovieCredits,
  getTVShowCredits,
  getMovieVideos,
  getTVShowVideos,
  getSimilarMovies,
  getSimilarTVShows,
  getMovieRecommendations,
  getTVShowRecommendations
} from '../services/tmdbApi';
import type { 
  MadPlayMovieDetails, 
  MadPlayTVShowDetails 
} from '../services/madplayApi';
import {
  getMadPlayMovieDetails,
  getMadPlayTVShowDetails
} from '../services/madplayApi';

export type ContentType = 'movie' | 'tv';

interface UseDetailedContentState<T> {
  details: T | null;
  credits: Credits | null;
  videos: VideosResponse | null;
  similar: (Movie | TVShow)[];
  recommendations: (Movie | TVShow)[];
  loading: boolean;
  error: string | null;
}

interface UseDetailedContentReturn<T> extends UseDetailedContentState<T> {
  fetchAllDetails: (id: number) => Promise<void>;
  reset: () => void;
}

// Generic detailed content hook
export const useDetailedContent = <T extends MovieDetails | TVShowDetails>(
  contentType: ContentType,
  id: number | null
): UseDetailedContentReturn<T> => {
  const [state, setState] = useState<UseDetailedContentState<T>>({
    details: null,
    credits: null,
    videos: null,
    similar: [],
    recommendations: [],
    loading: false,
    error: null,
  });

  const fetchAllDetails = async (contentId: number) => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      if (contentType === 'movie') {
        const [details, credits, videos, similar, recommendations] = await Promise.all([
          getMovieDetails(contentId),
          getMovieCredits(contentId),
          getMovieVideos(contentId),
          getSimilarMovies(contentId),
          getMovieRecommendations(contentId)
        ]);

        setState(prev => ({
          ...prev,
          details: details as T,
          credits,
          videos,
          similar: similar.results || [],
          recommendations: recommendations.results || [],
          loading: false,
        }));
      } else {
        const [details, credits, videos, similar, recommendations] = await Promise.all([
          getTVShowDetails(contentId),
          getTVShowCredits(contentId),
          getTVShowVideos(contentId),
          getSimilarTVShows(contentId),
          getTVShowRecommendations(contentId)
        ]);

        setState(prev => ({
          ...prev,
          details: details as T,
          credits,
          videos,
          similar: similar.results || [],
          recommendations: recommendations.results || [],
          loading: false,
        }));
      }
    } catch (error) {
      console.error(`Error fetching ${contentType} details:`, error);
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to fetch content details',
        loading: false,
      }));
    }
  };

  const reset = () => {
    setState({
      details: null,
      credits: null,
      videos: null,
      similar: [],
      recommendations: [],
      loading: false,
      error: null,
    });
  };

  useEffect(() => {
    if (id) {
      fetchAllDetails(id);
    } else {
      reset();
    }
  }, [id, contentType]);

  return {
    ...state,
    fetchAllDetails,
    reset,
  };
};

// Specific hooks for movies and TV shows
export const useMovieDetails = (movieId: number | null) => {
  return useDetailedContent<MovieDetails>('movie', movieId);
};

export const useTVShowDetails = (tvId: number | null) => {
  return useDetailedContent<TVShowDetails>('tv', tvId);
};

// Hook for fetching just basic details (lighter weight)
export const useBasicDetails = (contentType: ContentType, id: number | null) => {
  const [details, setDetails] = useState<MovieDetails | TVShowDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setDetails(null);
      return;
    }

    const fetchDetails = async () => {
      setLoading(true);
      setError(null);

      try {
        let result;
        if (contentType === 'movie') {
          result = await getMovieDetails(id);
        } else {
          result = await getTVShowDetails(id);
        }
        setDetails(result);
      } catch (err) {
        console.error(`Error fetching ${contentType} details:`, err);
        setError(err instanceof Error ? err.message : 'Failed to fetch details');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id, contentType]);

  return { details, loading, error };
};

// Hook for fetching credits only
export const useCredits = (contentType: ContentType, id: number | null) => {
  const [credits, setCredits] = useState<Credits | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setCredits(null);
      return;
    }

    const fetchCredits = async () => {
      setLoading(true);
      setError(null);

      try {
        let result;
        if (contentType === 'movie') {
          result = await getMovieCredits(id);
        } else {
          result = await getTVShowCredits(id);
        }
        setCredits(result);
      } catch (err) {
        console.error(`Error fetching ${contentType} credits:`, err);
        setError(err instanceof Error ? err.message : 'Failed to fetch credits');
      } finally {
        setLoading(false);
      }
    };

    fetchCredits();
  }, [id, contentType]);

  return { credits, loading, error };
};

// Hook for fetching videos only
export const useVideos = (contentType: ContentType, id: number | null) => {
  const [videos, setVideos] = useState<VideosResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setVideos(null);
      return;
    }

    const fetchVideos = async () => {
      setLoading(true);
      setError(null);

      try {
        let result;
        if (contentType === 'movie') {
          result = await getMovieVideos(id);
        } else {
          result = await getTVShowVideos(id);
        }
        setVideos(result);
      } catch (err) {
        console.error(`Error fetching ${contentType} videos:`, err);
        setError(err instanceof Error ? err.message : 'Failed to fetch videos');
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, [id, contentType]);

  return { videos, loading, error };
};

// Hybrid hook that uses MadPlay for basic details and TMDB for additional features
export const useHybridDetailedContent = <T extends MadPlayMovieDetails | MadPlayTVShowDetails>(
  contentType: ContentType,
  id: number | null
): UseDetailedContentReturn<T> => {
  const [state, setState] = useState<UseDetailedContentState<T>>({
    details: null,
    credits: null,
    videos: null,
    similar: [],
    recommendations: [],
    loading: false,
    error: null,
  });

  const fetchAllDetails = async (contentId: number) => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      if (contentType === 'movie') {
        // Use MadPlay for basic movie details, TMDB for additional features
        const [madPlayDetails, credits, videos, similar, recommendations] = await Promise.allSettled([
          getMadPlayMovieDetails(contentId),
          getMovieCredits(contentId),
          getMovieVideos(contentId),
          getSimilarMovies(contentId),
          getMovieRecommendations(contentId)
        ]);

        // Handle MadPlay details (primary source)
        let details: MadPlayMovieDetails | null = null;
        if (madPlayDetails.status === 'fulfilled' && madPlayDetails.value) {
          details = madPlayDetails.value;
        } else {
          // Fallback to TMDB if MadPlay doesn't have the content
          console.warn('Movie not found in MadPlay, falling back to TMDB');
          const tmdbDetails = await getMovieDetails(contentId);
          // Convert TMDB to MadPlay format for consistency
          details = {
            ...tmdbDetails,
            genres: tmdbDetails.genres || []
          } as MadPlayMovieDetails;
        }

        setState(prev => ({
          ...prev,
          details: details as T,
          credits: credits.status === 'fulfilled' ? credits.value : null,
          videos: videos.status === 'fulfilled' ? videos.value : null,
          similar: similar.status === 'fulfilled' ? similar.value.results || [] : [],
          recommendations: recommendations.status === 'fulfilled' ? recommendations.value.results || [] : [],
          loading: false,
        }));
      } else {
        // Use MadPlay for basic TV show details, TMDB for additional features
        const [madPlayDetails, credits, videos, similar, recommendations] = await Promise.allSettled([
          getMadPlayTVShowDetails(contentId),
          getTVShowCredits(contentId),
          getTVShowVideos(contentId),
          getSimilarTVShows(contentId),
          getTVShowRecommendations(contentId)
        ]);

        // Handle MadPlay details (primary source)
        let details: MadPlayTVShowDetails | null = null;
        if (madPlayDetails.status === 'fulfilled' && madPlayDetails.value) {
          details = madPlayDetails.value;
        } else {
          // Fallback to TMDB if MadPlay doesn't have the content
          console.warn('TV show not found in MadPlay, falling back to TMDB');
          const tmdbDetails = await getTVShowDetails(contentId);
          // Convert TMDB to MadPlay format for consistency
          details = {
            ...tmdbDetails,
            genres: tmdbDetails.genres || []
          } as MadPlayTVShowDetails;
        }

        setState(prev => ({
          ...prev,
          details: details as T,
          credits: credits.status === 'fulfilled' ? credits.value : null,
          videos: videos.status === 'fulfilled' ? videos.value : null,
          similar: similar.status === 'fulfilled' ? similar.value.results || [] : [],
          recommendations: recommendations.status === 'fulfilled' ? recommendations.value.results || [] : [],
          loading: false,
        }));
      }
    } catch (error) {
      console.error(`Error fetching ${contentType} details:`, error);
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to fetch content details',
        loading: false,
      }));
    }
  };

  const reset = () => {
    setState({
      details: null,
      credits: null,
      videos: null,
      similar: [],
      recommendations: [],
      loading: false,
      error: null,
    });
  };

  useEffect(() => {
    if (id) {
      fetchAllDetails(id);
    } else {
      reset();
    }
  }, [id, contentType]);

  return {
    ...state,
    fetchAllDetails,
    reset,
  };
};

// Hybrid hooks for movies and TV shows using MadPlay + TMDB
export const useHybridMovieDetails = (movieId: number | null) => {
  return useHybridDetailedContent<MadPlayMovieDetails>('movie', movieId);
};

export const useHybridTVShowDetails = (tvId: number | null) => {
  return useHybridDetailedContent<MadPlayTVShowDetails>('tv', tvId);
};