// AniList GraphQL API service
const ANILIST_API_URL = 'https://codemouse.io/api';

// Simple cache to prevent duplicate requests
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const requestCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// GraphQL queries
const TRENDING_ANIME_QUERY = `
  query ($page: Int, $perPage: Int) {
    Page(page: $page, perPage: $perPage) {
      pageInfo {
        total
        currentPage
        lastPage
        hasNextPage
        perPage
      }
      media(type: ANIME, sort: TRENDING_DESC) {
        id
        title {
          romaji
          english
          native
        }
        coverImage {
          large
          medium
        }
        bannerImage
        averageScore
        popularity
        episodes
        status
        genres
        startDate {
          year
          month
          day
        }
        endDate {
          year
          month
          day
        }
        season
        seasonYear
        description
        studios {
          nodes {
            name
          }
        }
        format
        duration
        source
        isAdult
        trailer {
          id
          site
          thumbnail
        }
      }
    }
  }
`;

const POPULAR_ANIME_QUERY = `
  query ($page: Int, $perPage: Int) {
    Page(page: $page, perPage: $perPage) {
      pageInfo {
        total
        currentPage
        lastPage
        hasNextPage
        perPage
      }
      media(type: ANIME, sort: POPULARITY_DESC) {
        id
        title {
          romaji
          english
          native
        }
        coverImage {
          large
          medium
        }
        bannerImage
        averageScore
        popularity
        episodes
        status
        genres
        startDate {
          year
          month
          day
        }
        endDate {
          year
          month
          day
        }
        season
        seasonYear
        description
        studios {
          nodes {
            name
          }
        }
        format
        duration
        source
        isAdult
        trailer {
          id
          site
          thumbnail
        }
      }
    }
  }
`;

const ANIME_DETAILS_QUERY = `
  query ($id: Int) {
    Media(id: $id, type: ANIME) {
      id
      title {
        romaji
        english
        native
      }
      coverImage {
        large
        medium
        extraLarge
      }
      bannerImage
      averageScore
      popularity
      episodes
      status
      genres
      startDate {
        year
        month
        day
      }
      endDate {
        year
        month
        day
      }
      season
      seasonYear
      description
      studios {
        nodes {
          name
        }
      }
      format
      duration
      source
      isAdult
      trailer {
        id
        site
        thumbnail
      }
      nextAiringEpisode {
        episode
        airingAt
        timeUntilAiring
      }
      tags {
        name
        description
        rank
      }
      characters(page: 1, perPage: 12, sort: ROLE) {
        edges {
          node {
            id
            name {
              full
              native
            }
            image {
              large
              medium
            }
            description
          }
          role
          voiceActors(language: JAPANESE, sort: RELEVANCE) {
            id
            name {
              full
              native
            }
            image {
              large
            }
            languageV2
          }
        }
      }
      staff(page: 1, perPage: 12, sort: RELEVANCE) {
        edges {
          node {
            id
            name {
              full
              native
            }
            image {
              large
              medium
            }
            description
            primaryOccupations
            dateOfBirth {
              year
              month
              day
            }
          }
          role
        }
      }
      relations {
        edges {
          node {
            id
            title {
              romaji
              english
              native
            }
            coverImage {
              large
              medium
            }
            type
            format
            status
            averageScore
            startDate {
              year
            }
          }
          relationType
        }
      }
      reviews(page: 1, perPage: 6, sort: RATING_DESC) {
        nodes {
          id
          summary
          body
          rating
          ratingAmount
          score
          private
          siteUrl
          createdAt
          updatedAt
          user {
            id
            name
            avatar {
              large
              medium
            }
          }
        }
      }
      recommendations(page: 1, perPage: 10, sort: RATING_DESC) {
        nodes {
          mediaRecommendation {
            id
            title {
              romaji
              english
            }
            coverImage {
              large
              medium
            }
            averageScore
            genres
            startDate {
              year
            }
            format
          }
        }
      }
    }
  }
`;

const SEARCH_ANIME_QUERY = `
  query ($search: String, $page: Int, $perPage: Int, $genre: String, $year: Int, $status: MediaStatus, $format: MediaFormat) {
    Page(page: $page, perPage: $perPage) {
      pageInfo {
        total
        currentPage
        lastPage
        hasNextPage
        perPage
      }
      media(type: ANIME, search: $search, genre: $genre, seasonYear: $year, status: $status, format: $format, sort: POPULARITY_DESC) {
        id
        title {
          romaji
          english
          native
        }
        coverImage {
          large
          medium
        }
        bannerImage
        averageScore
        popularity
        episodes
        status
        genres
        startDate {
          year
          month
          day
        }
        season
        seasonYear
        description
        studios {
          nodes {
            name
          }
        }
        format
        duration
        source
        isAdult
      }
    }
  }
`;

// Types
export interface AnimeTitle {
  romaji: string;
  english: string | null;
  native: string;
}

export interface CoverImage {
  large: string;
  medium: string;
  extraLarge?: string;
}

export interface Studio {
  name: string;
}

export interface Date {
  year: number | null;
  month: number | null;
  day: number | null;
}

export interface VoiceActor {
  id: number;
  name: {
    full: string;
    native: string;
  };
  image: {
    large: string;
  };
  languageV2: string;
}

export interface Character {
  id: number;
  name: {
    full: string;
    native: string;
  };
  image: {
    large: string;
    medium: string;
  };
  description: string | null;
}

export interface CharacterEdge {
  node: Character;
  role: string;
  voiceActors: VoiceActor[];
}

export interface Staff {
  id: number;
  name: {
    full: string;
    native: string;
  };
  image: {
    large: string;
    medium: string;
  };
  description: string | null;
  primaryOccupations: string[];
  dateOfBirth: Date;
}

export interface StaffEdge {
  node: Staff;
  role: string;
}

export interface Relation {
  id: number;
  title: AnimeTitle;
  coverImage: {
    large: string;
    medium: string;
  };
  type: string;
  format: string;
  status: string;
  averageScore: number | null;
  startDate: Date;
}

export interface RelationEdge {
  node: Relation;
  relationType: string;
}

export interface Review {
  id: number;
  summary: string;
  body: string;
  rating: number;
  ratingAmount: number;
  score: number;
  private: boolean;
  siteUrl: string;
  createdAt: number;
  updatedAt: number;
  user: {
    id: number;
    name: string;
    avatar: {
      large: string;
      medium: string;
    };
  };
}

export interface Recommendation {
  mediaRecommendation: {
    id: number;
    title: AnimeTitle;
    coverImage: CoverImage;
    averageScore: number | null;
    genres: string[];
    startDate: Date;
    format: string;
  };
}

export interface NextAiringEpisode {
  episode: number;
  airingAt: number;
  timeUntilAiring: number;
}

export interface Anime {
  id: number;
  title: AnimeTitle;
  coverImage: CoverImage;
  bannerImage: string | null;
  averageScore: number | null;
  popularity: number;
  episodes: number | null;
  status: string;
  genres: string[];
  startDate: Date;
  endDate: Date;
  season: string | null;
  seasonYear: number | null;
  description: string | null;
  studios: {
    nodes: Studio[];
  };
  format: string;
  duration: number | null;
  source: string;
  isAdult: boolean;
  trailer?: {
    id: string;
    site: string;
    thumbnail: string;
  };
  nextAiringEpisode?: NextAiringEpisode;
  characters?: {
    edges: CharacterEdge[];
  };
  staff?: {
    edges: StaffEdge[];
  };
  relations?: {
    edges: RelationEdge[];
  };
  reviews?: {
    nodes: Review[];
  };
  recommendations?: {
    nodes: Recommendation[];
  };
}

export interface PageInfo {
  total: number;
  currentPage: number;
  lastPage: number;
  hasNextPage: boolean;
  perPage: number;
}

export interface AnimeResponse {
  Page: {
    pageInfo: PageInfo;
    media: Anime[];
  };
}

export interface AnimeDetailResponse {
  Media: Anime;
}

// API functions
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function makeGraphQLRequest(query: string, variables: Record<string, unknown> = {}, retryCount = 0): Promise<any> {
  // Create cache key from query and variables
  const cacheKey = JSON.stringify({ query, variables });
  
  // Check cache first
  const cached = requestCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }

  const maxRetries = 3;
  const baseDelay = 1000; // 1 second

  try {
    const response = await fetch(ANILIST_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        query,
        variables,
      }),
    });

    if (!response.ok) {
      if (response.status === 429 && retryCount < maxRetries) {
        // Exponential backoff: wait 1s, 2s, 4s
        const delay = baseDelay * Math.pow(2, retryCount);
        console.warn(`Rate limited. Retrying in ${delay}ms... (attempt ${retryCount + 1}/${maxRetries})`);
        
        await new Promise(resolve => setTimeout(resolve, delay));
        return makeGraphQLRequest(query, variables, retryCount + 1);
      }
      
      if (response.status === 429) {
        throw new Error('Rate limit exceeded. Please try again later.');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.errors) {
      throw new Error(data.errors[0].message);
    }

    // Cache the successful response
    requestCache.set(cacheKey, {
      data: data.data,
      timestamp: Date.now()
    });

    return data.data;
  } catch (error) {
    if (error instanceof Error && error.message.includes('Rate limit') && retryCount < maxRetries) {
      const delay = baseDelay * Math.pow(2, retryCount);
      console.warn(`Request failed. Retrying in ${delay}ms... (attempt ${retryCount + 1}/${maxRetries})`);
      
      await new Promise(resolve => setTimeout(resolve, delay));
      return makeGraphQLRequest(query, variables, retryCount + 1);
    }
    
    console.error('GraphQL request failed:', error);
    throw error;
  }
}

export async function getTrendingAnime(page: number = 1, perPage: number = 20): Promise<AnimeResponse> {
  return makeGraphQLRequest(TRENDING_ANIME_QUERY, { page, perPage });
}

export async function getPopularAnime(page: number = 1, perPage: number = 20): Promise<AnimeResponse> {
  return makeGraphQLRequest(POPULAR_ANIME_QUERY, { page, perPage });
}

export async function getAnimeDetails(id: number): Promise<AnimeDetailResponse> {
  return makeGraphQLRequest(ANIME_DETAILS_QUERY, { id });
}

export async function searchAnime(
  search?: string,
  page: number = 1,
  perPage: number = 20,
  genre?: string,
  year?: number,
  status?: string,
  format?: string
): Promise<AnimeResponse> {
  // Filter out undefined values to avoid sending null parameters to the API
  const variables: Record<string, unknown> = {
    page,
    perPage,
  };
  
  if (search !== undefined && search !== null && search !== '') {
    variables.search = search;
  }
  if (genre !== undefined && genre !== null) {
    variables.genre = genre;
  }
  if (year !== undefined && year !== null) {
    variables.year = year;
  }
  if (status !== undefined && status !== null) {
    variables.status = status;
  }
  if (format !== undefined && format !== null) {
    variables.format = format;
  }
  
  return makeGraphQLRequest(SEARCH_ANIME_QUERY, variables);
}

// Utility functions
export function getAnimeTitle(anime: Anime): string {
  return anime.title.english || anime.title.romaji || anime.title.native;
}

export function getAnimeImage(anime: Anime): string {
  return anime.coverImage.large || anime.coverImage.medium || '/placeholder-anime.jpg';
}

export function getAnimeBanner(anime: Anime): string {
  return anime.bannerImage || anime.coverImage.extraLarge || anime.coverImage.large || '/placeholder-banner.jpg';
}

export function formatAnimeDate(date: Date): string {
  if (!date.year) return 'TBA';
  if (!date.month) return date.year.toString();
  if (!date.day) return `${date.month}/${date.year}`;
  return `${date.month}/${date.day}/${date.year}`;
}

export function getAnimeStudio(anime: Anime): string {
  return anime.studios.nodes[0]?.name || 'Unknown Studio';
}

export function formatAnimeStatus(status: string): string {
  switch (status) {
    case 'FINISHED':
      return 'Finished Airing';
    case 'RELEASING':
      return 'Currently Airing';
    case 'NOT_YET_RELEASED':
      return 'Not Yet Aired';
    case 'CANCELLED':
      return 'Cancelled';
    case 'HIATUS':
      return 'On Hiatus';
    default:
      return status;
  }
}

export function formatAnimeFormat(format: string): string {
  switch (format) {
    case 'TV':
      return 'TV Show';
    case 'TV_SHORT':
      return 'TV Short';
    case 'MOVIE':
      return 'Movie';
    case 'SPECIAL':
      return 'Special';
    case 'OVA':
      return 'OVA';
    case 'ONA':
      return 'ONA';
    case 'MUSIC':
      return 'Music';
    default:
      return format;
  }
}

export function getTrailerUrl(anime: Anime): string | null {
  if (!anime.trailer) {
    return null;
  }

  const { id, site } = anime.trailer;
  
  switch (site.toLowerCase()) {
    case 'youtube':
      return `https://www.youtube.com/watch?v=${id}`;
    case 'dailymotion':
      return `https://www.dailymotion.com/video/${id}`;
    default:
      return null;
  }
}

export function hasTrailer(anime: Anime): boolean {
  return !!(anime.trailer && anime.trailer.id && anime.trailer.site);
}

export function formatPopularity(popularity: number): string {
  if (popularity >= 1000000) {
    return `${(popularity / 1000000).toFixed(1)}M`;
  } else if (popularity >= 1000) {
    return `${(popularity / 1000).toFixed(1)}K`;
  }
  return popularity.toString();
}

export function formatEpisodeCount(episodes: number | null): string {
  if (episodes === null) {
    return '?';
  }
  return episodes.toString();
}

export function formatAverageScore(averageScore: number | null): string {
  if (averageScore === null) {
    return 'N/A';
  }
  return `${averageScore}%`;
}