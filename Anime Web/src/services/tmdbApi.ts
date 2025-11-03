const TMDB_API_KEY = '6e4273bb1758846bef23509e2657d603';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

export interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  adult: boolean;
  original_language: string;
  original_title: string;
  popularity: number;
  video: boolean;
}

export interface TVShow {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  adult: boolean;
  original_language: string;
  original_name: string;
  popularity: number;
  origin_country: string[];
}

export interface TMDBResponse<T = Movie> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface Genre {
  id: number;
  name: string;
}

// Detailed interfaces for movie and TV show details
export interface MovieDetails extends Movie {
  belongs_to_collection: {
    id: number;
    name: string;
    poster_path: string | null;
    backdrop_path: string | null;
  } | null;
  budget: number;
  genres: Genre[];
  homepage: string | null;
  imdb_id: string | null;
  production_companies: {
    id: number;
    logo_path: string | null;
    name: string;
    origin_country: string;
  }[];
  production_countries: {
    iso_3166_1: string;
    name: string;
  }[];
  revenue: number;
  runtime: number | null;
  spoken_languages: {
    english_name: string;
    iso_639_1: string;
    name: string;
  }[];
  status: string;
  tagline: string | null;
}

export interface TVShowDetails extends TVShow {
  created_by: {
    id: number;
    credit_id: string;
    name: string;
    gender: number;
    profile_path: string | null;
  }[];
  episode_run_time: number[];
  external_ids?: {
    imdb_id: string | null;
    freebase_mid: string | null;
    freebase_id: string | null;
    tvdb_id: number | null;
    tvrage_id: number | null;
    facebook_id: string | null;
    instagram_id: string | null;
    twitter_id: string | null;
  };
  genres: Genre[];
  homepage: string;
  in_production: boolean;
  languages: string[];
  last_air_date: string;
  last_episode_to_air: {
    air_date: string;
    episode_number: number;
    id: number;
    name: string;
    overview: string;
    production_code: string;
    season_number: number;
    still_path: string | null;
    vote_average: number;
    vote_count: number;
  } | null;
  networks: {
    id: number;
    name: string;
    logo_path: string | null;
    origin_country: string;
  }[];
  number_of_episodes: number;
  number_of_seasons: number;
  production_companies: {
    id: number;
    logo_path: string | null;
    name: string;
    origin_country: string;
  }[];
  production_countries: {
    iso_3166_1: string;
    name: string;
  }[];
  seasons: {
    air_date: string;
    episode_count: number;
    id: number;
    name: string;
    overview: string;
    poster_path: string | null;
    season_number: number;
  }[];
  spoken_languages: {
    english_name: string;
    iso_639_1: string;
    name: string;
  }[];
  status: string;
  tagline: string;
  type: string;
}

export interface CastMember {
  adult: boolean;
  gender: number | null;
  id: number;
  known_for_department: string;
  name: string;
  original_name: string;
  popularity: number;
  profile_path: string | null;
  cast_id?: number;
  character: string;
  credit_id: string;
  order: number;
}

export interface CrewMember {
  adult: boolean;
  gender: number | null;
  id: number;
  known_for_department: string;
  name: string;
  original_name: string;
  popularity: number;
  profile_path: string | null;
  credit_id: string;
  department: string;
  job: string;
}

export interface Credits {
  id: number;
  cast: CastMember[];
  crew: CrewMember[];
}

export interface Video {
  iso_639_1: string;
  iso_3166_1: string;
  name: string;
  key: string;
  site: string;
  size: number;
  type: string;
  official: boolean;
  published_at: string;
  id: string;
}

export interface VideosResponse {
  id: number;
  results: Video[];
}

export interface WatchProvider {
  provider_id: number;
  provider_name: string;
  logo_path: string;
}

// Streaming platform provider IDs
export const STREAMING_PROVIDERS = {
  NETFLIX: 8,
  AMAZON_PRIME: 119,
  DISNEY_PLUS: 337,
  HULU: 15,
  HBO_MAX: 384,
  APPLE_TV: 350,
  PARAMOUNT_PLUS: 531,
  CRUNCHYROLL: 283,
} as const;

/**
 * Get the full image URL for TMDB images
 */
export const getTMDBImageUrl = (path: string | null, size: 'w200' | 'w300' | 'w400' | 'w500' | 'w780' | 'w1280' | 'original' = 'w500'): string => {
  if (!path) return '/placeholder-movie.jpg';
  return `https://image.tmdb.org/t/p/${size}${path}`;
};

/**
 * Fetch popular movies
 */
export const getPopularMovies = async (page: number = 1): Promise<TMDBResponse> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching popular movies:', error);
    throw error;
  }
};

/**
 * Fetch top rated movies
 */
export const getTopRatedMovies = async (page: number = 1): Promise<TMDBResponse> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/movie/top_rated?api_key=${TMDB_API_KEY}&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching top rated movies:', error);
    throw error;
  }
};

/**
 * Fetch now playing movies
 */
export const getNowPlayingMovies = async (page: number = 1): Promise<TMDBResponse> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/movie/now_playing?api_key=${TMDB_API_KEY}&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching now playing movies:', error);
    throw error;
  }
};

/**
 * Fetch upcoming movies
 */
export const getUpcomingMovies = async (page: number = 1): Promise<TMDBResponse> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/movie/upcoming?api_key=${TMDB_API_KEY}&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching upcoming movies:', error);
    throw error;
  }
};

/**
 * Search movies
 */
export const searchMovies = async (query: string, page: number = 1): Promise<TMDBResponse> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error searching movies:', error);
    throw error;
  }
};

/**
 * Search TV shows
 */
export const searchTVShows = async (query: string, page: number = 1): Promise<TMDBResponse<TVShow>> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/search/tv?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error searching TV shows:', error);
    throw error;
  }
};



/**
 * Get movie genres
 */
export const getMovieGenres = async (): Promise<{ genres: Genre[] }> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/genre/movie/list?api_key=${TMDB_API_KEY}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching movie genres:', error);
    throw error;
  }
};

// ============ TV SHOWS API ============

/**
 * Fetch popular TV shows
 */
export const getPopularTVShows = async (page: number = 1): Promise<TMDBResponse<TVShow>> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/tv/popular?api_key=${TMDB_API_KEY}&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching popular TV shows:', error);
    throw error;
  }
};

/**
 * Fetch top rated TV shows
 */
export const getTopRatedTVShows = async (page: number = 1): Promise<TMDBResponse<TVShow>> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/tv/top_rated?api_key=${TMDB_API_KEY}&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching top rated TV shows:', error);
    throw error;
  }
};

/**
 * Fetch airing today TV shows
 */
export const getAiringTodayTVShows = async (page: number = 1): Promise<TMDBResponse<TVShow>> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/tv/airing_today?api_key=${TMDB_API_KEY}&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching airing today TV shows:', error);
    throw error;
  }
};

/**
 * Fetch on the air TV shows
 */
export const getOnTheAirTVShows = async (page: number = 1): Promise<TMDBResponse<TVShow>> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/tv/on_the_air?api_key=${TMDB_API_KEY}&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching on the air TV shows:', error);
    throw error;
  }
};

/**
 * Get TV show genres
 */
export const getTVGenres = async (): Promise<{ genres: Genre[] }> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/genre/tv/list?api_key=${TMDB_API_KEY}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching TV genres:', error);
    throw error;
  }
};

// ============ TRENDING API ============

/**
 * Fetch trending movies
 */
export const getTrendingMovies = async (timeWindow: 'day' | 'week' = 'week', page: number = 1): Promise<TMDBResponse<Movie>> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/trending/movie/${timeWindow}?api_key=${TMDB_API_KEY}&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching trending movies:', error);
    throw error;
  }
};

/**
 * Fetch trending TV shows
 */
export const getTrendingTVShows = async (timeWindow: 'day' | 'week' = 'week', page: number = 1): Promise<TMDBResponse<TVShow>> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/trending/tv/${timeWindow}?api_key=${TMDB_API_KEY}&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching trending TV shows:', error);
    throw error;
  }
};

// ============ STREAMING PLATFORM API ============

/**
 * Discover movies by streaming provider
 */
export const getMoviesByProvider = async (providerId: number, page: number = 1): Promise<TMDBResponse<Movie>> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/discover/movie?api_key=${TMDB_API_KEY}&with_watch_providers=${providerId}&watch_region=US&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching movies by provider:', error);
    throw error;
  }
};

/**
 * Discover TV shows by streaming provider
 */
export const getTVShowsByProvider = async (providerId: number, page: number = 1): Promise<TMDBResponse<TVShow>> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/discover/tv?api_key=${TMDB_API_KEY}&with_watch_providers=${providerId}&watch_region=US&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching TV shows by provider:', error);
    throw error;
  }
};

// ============ SPECIALIZED CONTENT API ============

/**
 * Get Korean dramas (K-dramas)
 */
export const getKoreanDramas = async (page: number = 1): Promise<TMDBResponse<TVShow>> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/discover/tv?api_key=${TMDB_API_KEY}&with_original_language=ko&with_genres=18&sort_by=popularity.desc&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching Korean dramas:', error);
    throw error;
  }
};

/**
 * Get anime content (Japanese animation)
 */
export const getAnimeContent = async (page: number = 1): Promise<TMDBResponse<TVShow>> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/discover/tv?api_key=${TMDB_API_KEY}&with_original_language=ja&with_genres=16&sort_by=popularity.desc&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching anime content:', error);
    throw error;
  }
};

// ============ CONVENIENCE FUNCTIONS ============

/**
 * Get Netflix content (movies and TV shows combined)
 */
export const getNetflixContent = async (page: number = 1): Promise<{ movies: TMDBResponse<Movie>; tvShows: TMDBResponse<TVShow> }> => {
  try {
    const [movies, tvShows] = await Promise.all([
      getMoviesByProvider(STREAMING_PROVIDERS.NETFLIX, page),
      getTVShowsByProvider(STREAMING_PROVIDERS.NETFLIX, page)
    ]);
    
    return { movies, tvShows };
  } catch (error) {
    console.error('Error fetching Netflix content:', error);
    throw error;
  }
};

/**
 * Get Prime Video content (movies and TV shows combined)
 */
export const getPrimeVideoContent = async (page: number = 1): Promise<{ movies: TMDBResponse<Movie>; tvShows: TMDBResponse<TVShow> }> => {
  try {
    const [movies, tvShows] = await Promise.all([
      getMoviesByProvider(STREAMING_PROVIDERS.AMAZON_PRIME, page),
      getTVShowsByProvider(STREAMING_PROVIDERS.AMAZON_PRIME, page)
    ]);
    
    return { movies, tvShows };
  } catch (error) {
    console.error('Error fetching Prime Video content:', error);
    throw error;
  }
};

// ============ DETAILED CONTENT FUNCTIONS ============

/**
 * Get detailed movie information
 */
export const getMovieDetails = async (movieId: number): Promise<MovieDetails> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/movie/${movieId}?api_key=${TMDB_API_KEY}&language=en-US`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching movie details:', error);
    throw error;
  }
};

/**
 * Get detailed TV show information
 */
export const getTVShowDetails = async (tvId: number): Promise<TVShowDetails> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/tv/${tvId}?api_key=${TMDB_API_KEY}&language=en-US&append_to_response=external_ids`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching TV show details:', error);
    throw error;
  }
};

/**
 * Get movie credits (cast and crew)
 */
export const getMovieCredits = async (movieId: number): Promise<Credits> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/movie/${movieId}/credits?api_key=${TMDB_API_KEY}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching movie credits:', error);
    throw error;
  }
};

/**
 * Get TV show credits (cast and crew)
 */
export const getTVShowCredits = async (tvId: number): Promise<Credits> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/tv/${tvId}/credits?api_key=${TMDB_API_KEY}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching TV show credits:', error);
    throw error;
  }
};

/**
 * Get movie videos (trailers, teasers, etc.)
 */
export const getMovieVideos = async (movieId: number): Promise<VideosResponse> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/movie/${movieId}/videos?api_key=${TMDB_API_KEY}&language=en-US`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching movie videos:', error);
    throw error;
  }
};

/**
 * Get TV show videos (trailers, teasers, etc.)
 */
export const getTVShowVideos = async (tvId: number): Promise<VideosResponse> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/tv/${tvId}/videos?api_key=${TMDB_API_KEY}&language=en-US`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching TV show videos:', error);
    throw error;
  }
};

/**
 * Get similar movies
 */
export const getSimilarMovies = async (movieId: number, page: number = 1): Promise<TMDBResponse<Movie>> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/movie/${movieId}/similar?api_key=${TMDB_API_KEY}&language=en-US&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching similar movies:', error);
    throw error;
  }
};

/**
 * Get similar TV shows
 */
export const getSimilarTVShows = async (tvId: number, page: number = 1): Promise<TMDBResponse<TVShow>> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/tv/${tvId}/similar?api_key=${TMDB_API_KEY}&language=en-US&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching similar TV shows:', error);
    throw error;
  }
};

/**
 * Get movie recommendations
 */
export const getMovieRecommendations = async (movieId: number, page: number = 1): Promise<TMDBResponse<Movie>> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/movie/${movieId}/recommendations?api_key=${TMDB_API_KEY}&language=en-US&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching movie recommendations:', error);
    throw error;
  }
};

/**
 * Get TV show recommendations
 */
export const getTVShowRecommendations = async (tvId: number, page: number = 1): Promise<TMDBResponse<TVShow>> => {
  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/tv/${tvId}/recommendations?api_key=${TMDB_API_KEY}&language=en-US&page=${page}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching TV show recommendations:', error);
    throw error;
  }
};

// ============ UTILITY FUNCTIONS ============



/**
 * Get YouTube video URL from video key
 */
export const getYouTubeUrl = (key: string): string => {
  return `https://www.youtube.com/watch?v=${key}`;
};

/**
 * Get YouTube thumbnail URL from video key
 */
export const getYouTubeThumbnail = (key: string): string => {
  return `https://img.youtube.com/vi/${key}/maxresdefault.jpg`;
};

/**
 * Format runtime in minutes to hours and minutes
 */
export const formatRuntime = (minutes: number | null): string => {
  if (!minutes) return 'Unknown';
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (hours === 0) return `${remainingMinutes}m`;
  if (remainingMinutes === 0) return `${hours}h`;
  return `${hours}h ${remainingMinutes}m`;
};

/**
 * Format release date
 */
export const formatReleaseDate = (dateString: string): string => {
  if (!dateString) return 'Unknown';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
};

/**
 * Format vote average to percentage
 */
export const formatVoteAverage = (voteAverage: number): string => {
  return `${Math.round(voteAverage * 10)}%`;
};