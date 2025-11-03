import axios from 'axios';

export interface AnimaHDAnime {
  _id: string;
  movieId: string;
  malId: string;
  title: string;
  url: string;
  season?: string;
  rating: string;
  language: string;
  storyLine: string;
  status: string;
  releaseYear: string;
  episodes: string;
  duration: string;
  trailer: string;
  genre: string[];
  categories: string[];
  movieDescription: string;
  dateAndTime: string;
  poster: string;
  cover: string;
  createdTimestamp: string;
  folders: Array<{
    buttonText: string;
    folderId: string;
    _id: string;
  }>;
  logo?: string;
  metadata: {
    title: string;
    tags: string[];
    description: string;
  };
}

export interface AnimaHDSpotlightResponse {
  data: AnimaHDAnime[];
  success: boolean;
}

export interface AnimaHDTop10Item {
  title: string;
  url: string;
  poster: string;
  rating: string;
  season: string;
  language: string;
  views: number;
}

export interface AnimaHDEpisode {
  _id: string;
  title: string;
  url: string;
  episodeNumber?: string;
  thumbnail?: string;
  duration?: string;
  description?: string;
  uploadDate?: string;
  videoUrl?: string;
  googleDriveId?: string;
}

export interface DecodedEpisodeData {
  fileId: string;
  timestamp: string;
  episodeTitle: string;
  googleDriveUrl: string;
  fullDecoded: string;
}

export interface AnimaHDFolderResponse {
  success: boolean;
  data: AnimaHDEpisode[];
  error?: string;
}

const ANIMAHD_BASE_URL = 'https://animahd.com/api';
const ANIMAHD_UPLOADS_URL = 'https://animahd.com/uploads';

// Array of CORS proxy services to try
const CORS_PROXIES = [
  'https://api.codetabs.com/v1/proxy?quest=',
  'https://thingproxy.freeboard.io/fetch/',
  'https://cors.bridged.cc/',
  'https://yacdn.org/proxy/',
];

// Utility function to get complete image URLs with multiple proxy fallbacks
export const getAnimaHDImageUrl = (imagePath: string, proxyIndex: number = 0): string => {
  if (!imagePath) return '';
  
  let fullImageUrl = '';
  
  // Handle different image path formats
  if (imagePath.startsWith('http')) {
    fullImageUrl = imagePath;
  } else if (imagePath.startsWith('/uploads/')) {
    fullImageUrl = `https://animahd.com${imagePath}`;
  } else if (imagePath.startsWith('uploads/')) {
    fullImageUrl = `https://animahd.com/${imagePath}`;
  } else {
    // For filenames like "1760376558222.webp"
    fullImageUrl = `${ANIMAHD_UPLOADS_URL}/${imagePath}`;
  }
  
  // If proxyIndex is within bounds, use proxy
  if (proxyIndex < CORS_PROXIES.length) {
    const proxy = CORS_PROXIES[proxyIndex];
    return `${proxy}${encodeURIComponent(fullImageUrl)}`;
  }
  
  // Return direct URL as final fallback
  return fullImageUrl;
};

// Get all possible URLs for an image (for comprehensive fallback)
export const getAnimaHDImageUrls = (imagePath: string): string[] => {
  if (!imagePath) return [];
  
  const urls: string[] = [];
  
  // Add all proxy URLs
  for (let i = 0; i < CORS_PROXIES.length; i++) {
    urls.push(getAnimaHDImageUrl(imagePath, i));
  }
  
  // Add direct URL as final fallback
  urls.push(getAnimaHDImageUrl(imagePath, CORS_PROXIES.length));
  
  return urls;
};

// Alternative function to get direct image URLs (fallback)
export const getAnimaHDImageUrlDirect = (imagePath: string): string => {
  return getAnimaHDImageUrl(imagePath, CORS_PROXIES.length);
};

// Extract YouTube video ID from various YouTube URL formats
export const extractYouTubeVideoId = (url: string): string | null => {
  if (!url) return null;
  
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/embed\/([^&\n?#]+)/,
    /youtube\.com\/v\/([^&\n?#]+)/,
    /youtube\.com\/watch\?.*v=([^&\n?#]+)/
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  
  return null;
};

// Generate YouTube embed URL with autoplay and mute for background video
export const getAnimaHDTrailerUrl = (trailerUrl: string): string | null => {
  if (!trailerUrl) return null;
  
  const videoId = extractYouTubeVideoId(trailerUrl);
  if (!videoId) return null;
  
  return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&showinfo=0&rel=0&iv_load_policy=3&modestbranding=1&disablekb=1`;
};

// Create axios instance with default config
const animahdApi = axios.create({
  baseURL: ANIMAHD_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getSpotlightAnime = async (): Promise<AnimaHDAnime[]> => {
  try {
    const response = await animahdApi.get<AnimaHDAnime[]>('/main/movie/spotlight');
    return response.data;
  } catch (error) {
    console.error('Error fetching spotlight anime:', error);
    throw new Error('Failed to fetch spotlight anime');
  }
};

export const getAnimeByUrl = async (url: string): Promise<AnimaHDAnime | null> => {
  try {
    const response = await animahdApi.get<AnimaHDAnime>(`/main/movie/${url}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching anime details:', error);
    return null;
  }
};

export const searchHindiAnime = async (query: string): Promise<AnimaHDAnime[]> => {
  try {
    // Use the correct AnimaHD search API endpoint format: /main/movie/search/{query}
    const response = await animahdApi.get<AnimaHDAnime[]>(`/main/movie/search/${encodeURIComponent(query)}`);
    return response.data || [];
  } catch (error) {
    console.error('Error searching Hindi anime:', error);
    throw error;
  }
};

export const getHindiDubbedAnime = async (): Promise<AnimaHDAnime[]> => {
  try {
    const response = await fetch('https://animahd.com/api/main/movie/category/Hindi%20Dubbed?originatedFrom=Carsoul');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching Hindi dubbed anime:', error);
    throw error;
  }
};

export const getOngoingAnime = async (): Promise<AnimaHDAnime[]> => {
  try {
    const response = await fetch('https://animahd.com/api/main/movie/category/Ongoing%20Anime?originatedFrom=Carsoul');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching ongoing anime:', error);
    throw error;
  }
};

export const getTop10Anime = async (): Promise<AnimaHDAnime[]> => {
  try {
    const response = await animahdApi.get<AnimaHDTop10Item[]>('/main/movie/Top10');
    if (Array.isArray(response.data)) {
      // Convert Top 10 items to AnimaHDAnime format
      return response.data.map((item, index) => ({
        _id: `top10-${index}`,
        movieId: item.url,
        malId: '',
        title: item.title,
        url: item.url,
        season: item.season,
        rating: item.rating,
        language: item.language,
        storyLine: '',
        status: 'Completed',
        releaseYear: '2024', // Default year since not provided
        episodes: '12', // Default episodes since not provided
        duration: '24min',
        trailer: '',
        genre: [], // Will be empty since not provided
        categories: [],
        movieDescription: '',
        dateAndTime: '',
        poster: item.poster,
        cover: item.poster, // Use poster as cover
        createdTimestamp: '',
        folders: [],
        metadata: {
          title: item.title,
          tags: [],
          description: ''
        }
      }));
    }
    return [];
  } catch (error) {
    console.error('Error fetching top 10 anime:', error);
    throw new Error('Failed to fetch top 10 anime');
  }
};

export const getAnimeMovies = async (): Promise<AnimaHDAnime[]> => {
  try {
    const response = await animahdApi.get('/main/movie/category/Anime%20Movies?originatedFrom=Carsoul');
    
    if (response.data && Array.isArray(response.data)) {
      return response.data.map((item: any) => ({
        _id: item._id || '',
        movieId: item.movieId || '',
        malId: item.malId || '',
        title: item.title || '',
        url: item.url || '',
        season: item.season || '',
        rating: item.rating || '0',
        language: item.language || '',
        storyLine: item.storyLine || '',
        status: item.status || '',
        releaseYear: item.releaseYear || '',
        episodes: item.episodes || '',
        duration: item.duration || '',
        trailer: item.trailer || '',
        genre: item.genre || [],
        categories: item.categories || [],
        movieDescription: item.movieDescription || '',
        dateAndTime: item.dateAndTime || '',
        poster: item.poster || '',
        cover: item.cover || '',
        createdTimestamp: item.createdTimestamp || '',
        folders: item.folders || [],
        logo: item.logo || '',
        metadata: item.metadata || {
          title: '',
          tags: [],
          description: ''
        }
      }));
    }
    
    return [];
  } catch (error) {
    console.error('Error fetching anime movies:', error);
    return [];
  }
};

export const getEnglishDubs = async (): Promise<AnimaHDAnime[]> => {
  try {
    const response = await animahdApi.get('/main/movie/category/English%20Dubs?originatedFrom=Carsoul');
    
    if (response.data && Array.isArray(response.data)) {
      return response.data.map((anime: any) => ({
        _id: anime._id || '',
        movieId: anime.movieId || '',
        malId: anime.malId || '',
        title: anime.title || '',
        url: anime.url || '',
        season: anime.season || '',
        rating: anime.rating || '0',
        language: anime.language || '',
        storyLine: anime.storyLine || '',
        status: anime.status || '',
        releaseYear: anime.releaseYear || '',
        episodes: anime.episodes || '',
        duration: anime.duration || '',
        trailer: anime.trailer || '',
        genre: anime.genre || [],
        categories: anime.categories || [],
        movieDescription: anime.movieDescription || '',
        dateAndTime: anime.dateAndTime || '',
        poster: anime.poster || '',
        cover: anime.cover || '',
        createdTimestamp: anime.createdTimestamp || '',
        folders: anime.folders || [],
        logo: anime.logo || '',
        metadata: anime.metadata || { title: '', tags: [], description: '' }
      }));
    }
    
    return [];
  } catch (error) {
    console.error('Error fetching English dubs:', error);
    throw new Error('Failed to fetch English dubs');
  }
};

export const getAnimeDetails = async (animeUrl: string): Promise<AnimaHDAnime | null> => {
  try {
    const response = await animahdApi.get(`/main/movie/getMovie/${animeUrl}?originatedFrom=MovieDetail`);
    
    if (response.data && Array.isArray(response.data) && response.data.length > 0) {
      const anime = response.data[0];
      return {
        _id: anime._id || '',
        movieId: anime.movieId || '',
        malId: anime.malId || '',
        title: anime.title || '',
        url: anime.url || '',
        season: anime.season || '',
        rating: anime.rating || '0',
        language: anime.language || '',
        storyLine: anime.storyLine || '',
        status: anime.status || '',
        releaseYear: anime.releaseYear || '',
        episodes: anime.episodes || '',
        duration: anime.duration || '',
        trailer: anime.trailer || '',
        genre: anime.genre || [],
        categories: anime.categories || [],
        movieDescription: anime.movieDescription || '',
        dateAndTime: anime.dateAndTime || '',
        poster: anime.poster || '',
        cover: anime.cover || '',
        createdTimestamp: anime.createdTimestamp || '',
        folders: anime.folders || [],
        logo: anime.logo || '',
        metadata: anime.metadata || { title: '', tags: [], description: '' }
      };
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching anime details:', error);
    throw new Error('Failed to fetch anime details');
  }
};

// Helper function to clean episode titles
const cleanEpisodeTitle = (title: string): string => {
  // Remove [ANIMAHD.COM] prefix and any variations, then remove file extensions
  return title
    .replace(/^\[ANIMAHD\.COM\]\s*/i, '')
    .replace(/^\[ANIMAHD\]\s*/i, '')
    .replace(/^ANIMAHD\.COM\s*/i, '')
    .replace(/^ANIMAHD\s*/i, '')
    .replace(/\.mkv$/i, '')
    .replace(/\.mp4$/i, '')
    .replace(/\.avi$/i, '')
    .trim();
};

// Function to decode episode URL
export const decodeEpisodeUrl = (episodeUrl: string): DecodedEpisodeData | null => {
  try {
    const urlParts = episodeUrl.split('/episode/');
    if (urlParts.length !== 2) {
      throw new Error('Invalid episode URL format');
    }
    
    const encodedPart = urlParts[1];
    const decoded = atob(encodedPart); // Use atob for browser compatibility
    
    // Split by colon, but be careful with the URL part
    const parts = decoded.split(':');
    if (parts.length < 4) {
      throw new Error('Invalid decoded format');
    }
    
    // Reconstruct the Google Drive URL (parts 3 onwards)
    const googleDriveUrl = parts.slice(3).join(':');
    
    return {
      fileId: parts[0],
      timestamp: parts[1],
      episodeTitle: parts[2],
      googleDriveUrl: googleDriveUrl,
      fullDecoded: decoded
    };
  } catch (error) {
    console.error('Error decoding episode URL:', error);
    return null;
  }
};

// Function to extract Google Drive file ID from URL
export const extractGoogleDriveId = (url: string): string | null => {
  try {
    // Handle different Google Drive URL formats
    const patterns = [
      /\/d\/([a-zA-Z0-9_-]+)/,
      /id=([a-zA-Z0-9_-]+)/,
      /file\/d\/([a-zA-Z0-9_-]+)/
    ];
    
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return match[1];
      }
    }
    
    return null;
  } catch (error) {
    console.error('Error extracting Google Drive ID:', error);
    return null;
  }
};

// Function to generate Google Drive iframe URL
export const getGoogleDriveIframeUrl = (fileId: string): string => {
  return `https://drive.google.com/file/d/${fileId}/preview`;
};

// Function to get video URL from episode data
export const getEpisodeVideoUrl = (episode: any): string | null => {
  try {
    // If episode has a direct video URL, use it
    if (episode.videoUrl) {
      return episode.videoUrl;
    }
    
    // If episode has Google Drive ID, generate iframe URL
    if (episode.googleDriveId) {
      return getGoogleDriveIframeUrl(episode.googleDriveId);
    }
    
    // Try to extract from episode URL if it's an AnimaHD episode URL
    if (episode.url && episode.url.includes('/episode/')) {
      const decoded = decodeEpisodeUrl(episode.url);
      if (decoded) {
        const driveId = extractGoogleDriveId(decoded.googleDriveUrl);
        if (driveId) {
          return getGoogleDriveIframeUrl(driveId);
        }
      }
    }
    
    return null;
  } catch (error) {
    console.error('Error getting episode video URL:', error);
    return null;
  }
};

export const getFolderdata = async (folderId: string): Promise<AnimaHDEpisode[]> => {
  try {
    const response = await animahdApi.get(`/main/cms/getFolderdata/${folderId}`);
    
    // The API directly returns an array of episodes
    if (response.data && Array.isArray(response.data)) {
      return response.data.map((episode: any) => {
        // Extract Google Drive ID from the episode data
        const googleDriveId = episode.id || extractGoogleDriveId(episode.thumbnailLink || '') || '';
        const videoUrl = googleDriveId ? getGoogleDriveIframeUrl(googleDriveId) : '';
        
        return {
          _id: episode._id || '',
          title: cleanEpisodeTitle(episode.name || episode.title || ''),
          url: episode.url || '',
          episodeNumber: episode.slNo?.toString() || episode.episodeNumber || episode.episode || '',
          thumbnail: episode.thumbnailLink || episode.thumbnail || episode.poster || '',
          duration: episode.duration || '',
          description: episode.description || '',
          uploadDate: episode.modifiedTime || episode.uploadDate || episode.dateAndTime || '',
          videoUrl: videoUrl,
          googleDriveId: googleDriveId
        };
      });
    }
    
    return [];
  } catch (error) {
    console.error('Error fetching folder data:', error);
    throw new Error('Failed to fetch episode list');
  }
};

export default animahdApi;