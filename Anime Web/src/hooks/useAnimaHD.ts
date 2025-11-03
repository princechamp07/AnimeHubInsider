import { useState, useEffect, useCallback } from 'react';
import { getSpotlightAnime, searchHindiAnime, getHindiDubbedAnime, getOngoingAnime, getTop10Anime, getAnimeMovies, getEnglishDubs, getAnimeDetails, getFolderdata } from '../services/animahdApi';
import type { AnimaHDAnime, AnimaHDEpisode } from '../services/animahdApi';

export const useSpotlightAnime = () => {
  const [data, setData] = useState<AnimaHDAnime[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSpotlight = async () => {
      try {
        setLoading(true);
        setError(null);
        const spotlightData = await getSpotlightAnime();
        setData(spotlightData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch spotlight anime');
      } finally {
        setLoading(false);
      }
    };

    fetchSpotlight();
  }, []);

  return { data, loading, error };
};

export const useEpisodeList = (folderId: string) => {
  const [data, setData] = useState<AnimaHDEpisode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEpisodes = async () => {
      if (!folderId) return;
      
      try {
        setLoading(true);
        setError(null);
        const episodes = await getFolderdata(folderId);
        setData(episodes);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch episodes');
      } finally {
        setLoading(false);
      }
    };

    fetchEpisodes();
  }, [folderId]);

  return { data, loading, error };
};

export const useAnimeDetails = (slug: string) => {
  const [data, setData] = useState<AnimaHDAnime | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetails = async () => {
      if (!slug) return;
      
      try {
        setLoading(true);
        setError(null);
        const details = await getAnimeDetails(slug);
        setData(details);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch anime details');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [slug]);

  return { data, loading, error };
};

export const useHindiAnimeSearch = () => {
  const [data, setData] = useState<AnimaHDAnime[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(async (query: string) => {
    if (!query.trim()) {
      setData([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const results = await searchHindiAnime(query);
      setData(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search anime');
      setData([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData([]);
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, search, reset };
};

export const useHindiDubbedAnime = () => {
  const [data, setData] = useState<AnimaHDAnime[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await getHindiDubbedAnime();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch Hindi dubbed anime');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { data, loading, error };
};

export const useOngoingAnime = () => {
  const [data, setData] = useState<AnimaHDAnime[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await getOngoingAnime();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch ongoing anime');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { data, loading, error };
};

export const useTop10Anime = () => {
  const [data, setData] = useState<AnimaHDAnime[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await getTop10Anime();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch top 10 anime');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { data, loading, error };
};

export const useAnimeMovies = () => {
  const [data, setData] = useState<AnimaHDAnime[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await getAnimeMovies();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch anime movies');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { data, loading, error };
};

export const useEnglishDubs = () => {
  const [data, setData] = useState<AnimaHDAnime[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await getEnglishDubs();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch English dubs');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { data, loading, error };
};