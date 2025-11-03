/**
 * Utility functions for generating and parsing URL slugs for anime pages
 * This improves SEO by creating descriptive URLs instead of just using IDs
 */

/**
 * Generates a URL-friendly slug from an anime title
 * @param title - The anime title
 * @param id - The anime ID (used as fallback and for uniqueness)
 * @returns A URL-friendly slug
 */
export const generateAnimeSlug = (title: string, id: number): string => {
  if (!title || !id) {
    return `anime-${id || 'unknown'}`;
  }

  // Clean and format the title
  const slug = title
    .toLowerCase()
    .trim()
    // Remove common anime suffixes and patterns
    .replace(/\s*\(.*?\)\s*/g, '') // Remove anything in parentheses
    .replace(/\s*:.*$/g, '') // Remove subtitle after colon (keep main title only)
    .replace(/season\s*\d+/gi, '') // Remove "Season X"
    .replace(/\s*tv\s*/gi, '') // Remove "TV"
    .replace(/\s*ova\s*/gi, '') // Remove "OVA"
    .replace(/\s*movie\s*/gi, '') // Remove "Movie"
    .replace(/\s*special\s*/gi, '') // Remove "Special"
    // Clean up the remaining text
    .replace(/[^\w\s]/g, '') // Remove all special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
    .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
    .trim();

  // Ensure we have a valid slug, fallback to id if needed
  const cleanSlug = slug || `anime-${id}`;
  
  // Add ID at the end for uniqueness and easier parsing
  return `${cleanSlug}-${id}`;
};

/**
 * Extracts the anime ID from a slug
 * @param slug - The URL slug (e.g., "attack-on-titan-16498" or just "16498")
 * @returns The anime ID or null if not found
 */
export const parseAnimeIdFromSlug = (slug: string): number | null => {
  if (!slug) return null;

  // Try to extract ID from the end of the slug (after last hyphen)
  const parts = slug.split('-');
  const lastPart = parts[parts.length - 1];
  
  // Check if the last part is a valid number
  const id = parseInt(lastPart, 10);
  if (!isNaN(id) && id > 0) {
    return id;
  }

  // Fallback: try to parse the entire slug as an ID (for backward compatibility)
  const directId = parseInt(slug, 10);
  if (!isNaN(directId) && directId > 0) {
    return directId;
  }

  return null;
};

/**
 * Generates a watch page slug
 * @param title - The anime title
 * @param id - The anime ID
 * @param episode - Optional episode number
 * @returns A URL-friendly slug for the watch page
 */
export const generateWatchSlug = (title: string, id: number, episode?: number): string => {
  const baseSlug = generateAnimeSlug(title, id);
  
  if (episode) {
    return `${baseSlug}-episode-${episode}`;
  }
  
  return baseSlug;
};

/**
 * Parses episode number from a watch slug
 * @param slug - The watch page slug
 * @returns Object with anime ID and episode number
 */
export const parseWatchSlug = (slug: string): { animeId: number | null; episode: number | null } => {
  if (!slug) return { animeId: null, episode: null };

  // Check if slug contains episode information
  const episodeMatch = slug.match(/-episode-(\d+)$/);
  let episode: number | null = null;
  let slugWithoutEpisode = slug;

  if (episodeMatch) {
    episode = parseInt(episodeMatch[1], 10);
    slugWithoutEpisode = slug.replace(/-episode-\d+$/, '');
  }

  const animeId = parseAnimeIdFromSlug(slugWithoutEpisode);

  return { animeId, episode };
};

/**
 * Creates a complete anime detail URL
 * @param title - The anime title
 * @param id - The anime ID
 * @returns Complete URL path for anime detail page
 */
export const createAnimeDetailUrl = (title: string, id: number): string => {
  const slug = generateAnimeSlug(title, id);
  return `/anime/${slug}`;
};

/**
 * Creates a complete watch URL
 * @param title - The anime title
 * @param id - The anime ID
 * @param episode - Optional episode number
 * @returns Complete URL path for watch page
 */
export const createWatchUrl = (title: string, id: number, episode?: number): string => {
  const slug = generateWatchSlug(title, id, episode);
  return `/watch/${slug}`;
};

/**
 * Validates if a slug is properly formatted
 * @param slug - The slug to validate
 * @returns Boolean indicating if the slug is valid
 */
export const isValidSlug = (slug: string): boolean => {
  if (!slug || typeof slug !== 'string') return false;
  
  // Check if slug contains at least one character and ends with a number (ID)
  const slugPattern = /^.+-\d+$/;
  return slugPattern.test(slug);
};

/**
 * Generates a URL-friendly slug from a movie title
 * @param title - The movie title
 * @param id - The movie ID (used as fallback and for uniqueness)
 * @returns A URL-friendly slug
 */
export const generateMovieSlug = (title: string, id: number): string => {
  if (!title || !id) {
    return `movie-${id || 'unknown'}`;
  }

  // Clean and format the title
  const slug = title
    .toLowerCase()
    .trim()
    // Remove common movie patterns
    .replace(/\s*\(.*?\)\s*/g, '') // Remove anything in parentheses (year, etc.)
    .replace(/\s*:.*$/g, '') // Remove subtitle after colon (keep main title only)
    .replace(/\s*-.*$/g, '') // Remove subtitle after dash
    .replace(/\s*part\s*\d+/gi, '') // Remove "Part X"
    .replace(/\s*volume\s*\d+/gi, '') // Remove "Volume X"
    .replace(/\s*chapter\s*\d+/gi, '') // Remove "Chapter X"
    // Clean up the remaining text
    .replace(/[^\w\s]/g, '') // Remove all special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
    .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
    .trim();

  // Ensure we have a valid slug, fallback to id if needed
  const cleanSlug = slug || `movie-${id}`;
  
  // Add ID at the end for uniqueness and easier parsing
  return `${cleanSlug}-${id}`;
};

/**
 * Generates a URL-friendly slug from a TV show title
 * @param title - The TV show title
 * @param id - The TV show ID (used as fallback and for uniqueness)
 * @returns A URL-friendly slug
 */
export const generateTVShowSlug = (title: string, id: number): string => {
  if (!title || !id) {
    return `tv-${id || 'unknown'}`;
  }

  // Clean and format the title
  const slug = title
    .toLowerCase()
    .trim()
    // Remove common TV show patterns
    .replace(/\s*\(.*?\)\s*/g, '') // Remove anything in parentheses (year, etc.)
    .replace(/\s*:.*$/g, '') // Remove subtitle after colon (keep main title only)
    .replace(/\s*-.*$/g, '') // Remove subtitle after dash
    .replace(/\s*season\s*\d+/gi, '') // Remove "Season X"
    .replace(/\s*series\s*\d+/gi, '') // Remove "Series X"
    .replace(/\s*part\s*\d+/gi, '') // Remove "Part X"
    .replace(/\s*volume\s*\d+/gi, '') // Remove "Volume X"
    .replace(/\s*chapter\s*\d+/gi, '') // Remove "Chapter X"
    // Clean up the remaining text
    .replace(/[^\w\s]/g, '') // Remove all special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
    .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
    .trim();

  // Ensure we have a valid slug, fallback to id if needed
  const cleanSlug = slug || `tv-${id}`;
  
  // Add ID at the end for uniqueness and easier parsing
  return `${cleanSlug}-${id}`;
};

/**
 * Extracts the movie ID from a slug
 * @param slug - The URL slug (e.g., "avengers-endgame-299534" or just "299534")
 * @returns The movie ID or null if not found
 */
export const parseMovieIdFromSlug = (slug: string): number | null => {
  if (!slug) return null;

  // Try to extract ID from the end of the slug
  const match = slug.match(/-(\d+)$/);
  if (match) {
    return parseInt(match[1], 10);
  }

  // If no hyphen-separated ID, check if the entire slug is a number
  const numericSlug = parseInt(slug, 10);
  if (!isNaN(numericSlug)) {
    return numericSlug;
  }

  return null;
};

/**
 * Extracts the TV show ID from a slug
 * @param slug - The URL slug (e.g., "breaking-bad-1396" or just "1396")
 * @returns The TV show ID or null if not found
 */
export const parseTVShowIdFromSlug = (slug: string): number | null => {
  if (!slug) return null;

  // Try to extract ID from the end of the slug
  const match = slug.match(/-(\d+)$/);
  if (match) {
    return parseInt(match[1], 10);
  }

  // If no hyphen-separated ID, check if the entire slug is a number
  const numericSlug = parseInt(slug, 10);
  if (!isNaN(numericSlug)) {
    return numericSlug;
  }

  return null;
};

/**
 * Creates a movie detail URL with slug
 * @param title - The movie title
 * @param id - The movie ID
 * @returns The complete URL path
 */
export const createMovieDetailUrl = (title: string, id: number): string => {
  const slug = generateMovieSlug(title, id);
  return `/movie/${slug}`;
};

/**
 * Creates a TV show detail URL with slug
 * @param title - The TV show title
 * @param id - The TV show ID
 * @returns The complete URL path
 */
export const createTVShowDetailUrl = (title: string, id: number): string => {
  const slug = generateTVShowSlug(title, id);
  return `/tv/${slug}`;
};