const MADPLAY_BASE_URL = 'https://madplay.site/api/backendfetch';

// TypeScript interfaces for MadPlay API responses
export interface MadPlayMovie {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  adult: boolean;
  original_language: string;
  popularity: number;
  video: boolean;
}

export interface MadPlayTVShow {
  id: number;
  name: string;
  original_name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  adult: boolean;
  original_language: string;
  popularity: number;
  origin_country: string[];
}

export interface MadPlayResponse<T = MadPlayMovie> {
  page: number;
  results: T[];
  dates?: {
    maximum: string;
    minimum: string;
  };
  total_pages?: number;
  total_results?: number;
}

// Extended interfaces for detailed content (compatible with TMDB structure)
export interface MadPlayMovieDetails extends MadPlayMovie {
  // Additional fields that might be available from MadPlay
  genres: { id: number; name: string; }[];
  runtime?: number;
  budget?: number;
  revenue?: number;
  production_companies?: {
    id: number;
    name: string;
    logo_path: string | null;
    origin_country: string;
  }[];
  production_countries?: {
    iso_3166_1: string;
    name: string;
  }[];
  spoken_languages?: {
    iso_639_1: string;
    name: string;
  }[];
  status?: string;
  tagline?: string;
  homepage?: string;
  imdb_id?: string;
}

export interface MadPlayTVShowDetails extends MadPlayTVShow {
  // Additional fields that might be available from MadPlay
  genres: { id: number; name: string; }[];
  episode_run_time?: number[];
  number_of_episodes?: number;
  number_of_seasons?: number;
  seasons?: {
    id: number;
    name: string;
    overview: string;
    poster_path: string | null;
    season_number: number;
    episode_count: number;
    air_date: string;
  }[];
  networks?: {
    id: number;
    name: string;
    logo_path: string | null;
    origin_country: string;
  }[];
  production_companies?: {
    id: number;
    name: string;
    logo_path: string | null;
    origin_country: string;
  }[];
  created_by?: {
    id: number;
    name: string;
    profile_path: string | null;
  }[];
  last_air_date?: string;
  next_episode_to_air?: {
    id: number;
    name: string;
    overview: string;
    air_date: string;
    episode_number: number;
    season_number: number;
  } | null;
  status?: string;
  type?: string;
  homepage?: string;
}

// Utility function to get full image URL
export const getMadPlayImageUrl = (path: string | null, size: 'w200' | 'w300' | 'w400' | 'w500' | 'w780' | 'w1280' | 'original' = 'w500'): string => {
  if (!path) return '/placeholder-image.jpg';
  return `https://image.tmdb.org/t/p/${size}${path}`;
};

/**
 * Fetch latest movies from MadPlay API
 */
export const getLatestMovies = async (page: number = 1, language: string = 'en-US'): Promise<MadPlayResponse<MadPlayMovie>> => {
  try {
    const response = await fetch(
      `${MADPLAY_BASE_URL}?requestID=latestMovie&language=${language}&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching latest movies from MadPlay:', error);
    throw error;
  }
};

/**
 * Fetch latest TV shows from MadPlay API
 */
export const getLatestTVShows = async (page: number = 1, language: string = 'en-US'): Promise<MadPlayResponse<MadPlayTVShow>> => {
  try {
    const response = await fetch(
      `${MADPLAY_BASE_URL}?requestID=latestTv&language=${language}&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching latest TV shows from MadPlay:', error);
    throw error;
  }
};

/**
 * Generic function to fetch content by type
 */
export const getMadPlayContent = async (
  type: 'latestMovie' | 'latestTv',
  page: number = 1,
  language: string = 'en-US'
): Promise<MadPlayResponse<MadPlayMovie | MadPlayTVShow>> => {
  try {
    const requestID = type === 'latestMovie' ? 'latestMovie' : 'latestTv';
    const response = await fetch(
      `${MADPLAY_BASE_URL}?requestID=${requestID}&language=${language}&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`Error fetching ${type} from MadPlay:`, error);
    throw error;
  }
};

/**
 * Fetch individual movie details by ID from MadPlay API
 * Since MadPlay doesn't have a specific detail endpoint, we search through latest movies
 */
export const getMadPlayMovieDetails = async (movieId: number, language: string = 'en-US'): Promise<MadPlayMovieDetails | null> => {
  try {
    // Search through multiple pages to find the movie
    for (let page = 1; page <= 5; page++) {
      const response = await getLatestMovies(page, language);
      const movie = response.results.find(m => m.id === movieId);
      if (movie) {
        return convertMadPlayMovieToDetails(movie);
      }
    }
    return null; // Movie not found in latest movies
  } catch (error) {
    console.error('Error fetching movie details from MadPlay:', error);
    throw error;
  }
};

/**
 * Fetch individual TV show details by ID from MadPlay API
 * Since MadPlay doesn't have a specific detail endpoint, we search through latest TV shows
 */
export const getMadPlayTVShowDetails = async (tvId: number, language: string = 'en-US'): Promise<MadPlayTVShowDetails | null> => {
  try {
    // Search through multiple pages to find the TV show
    for (let page = 1; page <= 5; page++) {
      const response = await getLatestTVShows(page, language);
      const tvShow = response.results.find(tv => tv.id === tvId);
      if (tvShow) {
        return convertMadPlayTVShowToDetails(tvShow);
      }
    }
    return null; // TV show not found in latest shows
  } catch (error) {
    console.error('Error fetching TV show details from MadPlay:', error);
    throw error;
  }
};

// Genre mapping for converting genre_ids to genre objects
const GENRE_MAP: { [key: number]: string } = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Science Fiction',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
  10759: 'Action & Adventure',
  10762: 'Kids',
  10763: 'News',
  10764: 'Reality',
  10765: 'Sci-Fi & Fantasy',
  10766: 'Soap',
  10767: 'Talk',
  10768: 'War & Politics'
};

/**
 * Convert MadPlay movie to detailed format
 */
export const convertMadPlayMovieToDetails = (madPlayMovie: MadPlayMovie): MadPlayMovieDetails => {
  return {
    ...madPlayMovie,
    genres: madPlayMovie.genre_ids.map(id => ({ id, name: GENRE_MAP[id] || 'Unknown' }))
  };
};

/**
 * Convert MadPlay TV show to detailed format
 */
export const convertMadPlayTVShowToDetails = (madPlayTVShow: MadPlayTVShow): MadPlayTVShowDetails => {
  return {
    ...madPlayTVShow,
    genres: madPlayTVShow.genre_ids.map(id => ({ id, name: GENRE_MAP[id] || 'Unknown' }))
  };
};

/**
 * Convert MadPlay movie to TMDB-compatible format for easier integration
 */
export const convertMadPlayMovieToTMDB = (madPlayMovie: MadPlayMovie) => {
  return {
    id: madPlayMovie.id,
    title: madPlayMovie.title,
    original_title: madPlayMovie.original_title,
    overview: madPlayMovie.overview,
    poster_path: madPlayMovie.poster_path,
    backdrop_path: madPlayMovie.backdrop_path,
    release_date: madPlayMovie.release_date,
    vote_average: madPlayMovie.vote_average,
    vote_count: madPlayMovie.vote_count,
    genre_ids: madPlayMovie.genre_ids,
    adult: madPlayMovie.adult,
    original_language: madPlayMovie.original_language,
    popularity: madPlayMovie.popularity,
    video: madPlayMovie.video,
  };
};

/**
 * Convert MadPlay TV show to TMDB-compatible format for easier integration
 */
export const convertMadPlayTVShowToTMDB = (madPlayTVShow: MadPlayTVShow) => {
  return {
    id: madPlayTVShow.id,
    name: madPlayTVShow.name,
    original_name: madPlayTVShow.original_name,
    overview: madPlayTVShow.overview,
    poster_path: madPlayTVShow.poster_path,
    backdrop_path: madPlayTVShow.backdrop_path,
    first_air_date: madPlayTVShow.first_air_date,
    vote_average: madPlayTVShow.vote_average,
    vote_count: madPlayTVShow.vote_count,
    genre_ids: madPlayTVShow.genre_ids,
    adult: madPlayTVShow.adult,
    original_language: madPlayTVShow.original_language,
    popularity: madPlayTVShow.popularity,
    origin_country: madPlayTVShow.origin_country,
  };
};

/**
 * Utility function to format vote average for display
 */
export const formatMadPlayVoteAverage = (voteAverage: number): string => {
  return voteAverage.toFixed(1);
};

/**
 * Utility function to format release date
 */
export const formatMadPlayReleaseDate = (dateString: string): string => {
  if (!dateString) return 'Unknown';
  
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  } catch {
    return dateString;
  }
};

/**
 * Convert MadPlay response to TMDB-compatible response format
 */
export const convertMadPlayResponseToTMDB = <T, R>(
  madPlayResponse: MadPlayResponse<T>,
  convertItem: (item: T) => R
) => {
  return {
    page: madPlayResponse.page,
    results: madPlayResponse.results.map(convertItem),
    total_pages: madPlayResponse.total_pages || 1,
    total_results: madPlayResponse.total_results || madPlayResponse.results.length,
  };
};