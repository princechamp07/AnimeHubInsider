import { useState, useCallback } from 'react';
import { searchAnime, type AnimeResponse } from '../services/anilistApi';
import { searchHindiAnime, type AnimaHDAnime } from '../services/animahdApi';

export interface CombinedSearchResult {
  anilistResults: AnimeResponse | null;
  hindiResults: AnimaHDAnime[];
  totalResults: number;
}

export function useCombinedSearch() {
  const [data, setData] = useState<CombinedSearchResult>({
    anilistResults: null,
    hindiResults: [],
    totalResults: 0
  });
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

      // Perform both searches concurrently
      const [anilistResult, hindiResult] = await Promise.allSettled([
        searchAnime(
          searchTerm,
          page,
          perPage,
          filters?.genre,
          filters?.year,
          filters?.status,
          filters?.format
        ),
        searchTerm ? searchHindiAnime(searchTerm) : Promise.resolve([])
      ]);

      let anilistData: AnimeResponse | null = null;
      let hindiData: AnimaHDAnime[] = [];

      // Handle AniList results
      if (anilistResult.status === 'fulfilled') {
        anilistData = anilistResult.value;
      } else {
        console.warn('AniList search failed:', anilistResult.reason);
      }

      // Handle Hindi anime results
      if (hindiResult.status === 'fulfilled') {
        hindiData = hindiResult.value;
      } else {
        console.warn('Hindi anime search failed:', hindiResult.reason);
      }

      const totalResults = (anilistData?.Page?.media?.length || 0) + hindiData.length;

      setData({
        anilistResults: anilistData,
        hindiResults: hindiData,
        totalResults
      });

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData({
      anilistResults: null,
      hindiResults: [],
      totalResults: 0
    });
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, search, reset };
}