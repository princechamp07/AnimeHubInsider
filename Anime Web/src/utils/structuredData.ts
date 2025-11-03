// Structured Data (JSON-LD) generators for SEO

interface BaseContent {
  id: string | number;
  title: string;
  description?: string;
  image?: string;
  url?: string;
  datePublished?: string;
  dateModified?: string;
}

interface MovieData extends BaseContent {
  director?: string[];
  actor?: string[];
  genre?: string[];
  duration?: string;
  releaseDate?: string;
  rating?: {
    ratingValue: number;
    ratingCount: number;
  };
}

interface TVShowData extends BaseContent {
  numberOfSeasons?: number;
  numberOfEpisodes?: number;
  genre?: string[];
  startDate?: string;
  endDate?: string;
  creator?: string[];
  actor?: string[];
}

interface AnimeData extends BaseContent {
  genre?: string[];
  studio?: string;
  episodes?: number;
  status?: string;
  season?: string;
  year?: number;
}

export function generateWebsiteStructuredData() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "AnimeHubInsider",
    "alternateName": "Anime Hub Insider",
    "url": "https://animehubinsider.com",
    "description": "Watch your favorite anime series and movies online in HD quality. Stream the latest anime episodes, discover new series, and enjoy unlimited anime content.",
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": "https://animehubinsider.com/search?q={search_term_string}"
      },
      "query-input": "required name=search_term_string"
    },
    "sameAs": [
      "https://twitter.com/animehubinsider",
      "https://facebook.com/animehubinsider",
      "https://instagram.com/animehubinsider"
    ]
  };
}

export function generateOrganizationStructuredData() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "AnimeHubInsider",
    "url": "https://animehubinsider.com",
    "logo": "https://animehubinsider.com/logo.png",
    "description": "Your ultimate destination for streaming anime online in HD quality.",
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "customer service",
      "email": "support@animehubinsider.com"
    },
    "sameAs": [
      "https://twitter.com/animehubinsider",
      "https://facebook.com/animehubinsider",
      "https://instagram.com/animehubinsider"
    ]
  };
}

export function generateMovieStructuredData(movie: MovieData) {
  const baseUrl = "https://animehubinsider.com";
  
  return {
    "@context": "https://schema.org",
    "@type": "Movie",
    "name": movie.title,
    "description": movie.description,
    "image": movie.image ? (movie.image.startsWith('http') ? movie.image : `${baseUrl}${movie.image}`) : undefined,
    "url": `${baseUrl}/movie/${movie.id}`,
    "datePublished": movie.releaseDate || movie.datePublished,
    "dateModified": movie.dateModified,
    "director": movie.director?.map(name => ({
      "@type": "Person",
      "name": name
    })),
    "actor": movie.actor?.map(name => ({
      "@type": "Person",
      "name": name
    })),
    "genre": movie.genre,
    "duration": movie.duration,
    "aggregateRating": movie.rating ? {
      "@type": "AggregateRating",
      "ratingValue": movie.rating.ratingValue,
      "ratingCount": movie.rating.ratingCount,
      "bestRating": 10,
      "worstRating": 1
    } : undefined,
    "potentialAction": {
      "@type": "WatchAction",
      "target": `${baseUrl}/watch-movie/${movie.id}`
    }
  };
}

export function generateTVShowStructuredData(show: TVShowData) {
  const baseUrl = "https://animehubinsider.com";
  
  return {
    "@context": "https://schema.org",
    "@type": "TVSeries",
    "name": show.title,
    "description": show.description,
    "image": show.image ? (show.image.startsWith('http') ? show.image : `${baseUrl}${show.image}`) : undefined,
    "url": `${baseUrl}/tv/${show.id}`,
    "datePublished": show.startDate || show.datePublished,
    "dateModified": show.dateModified,
    "startDate": show.startDate,
    "endDate": show.endDate,
    "numberOfSeasons": show.numberOfSeasons,
    "numberOfEpisodes": show.numberOfEpisodes,
    "creator": show.creator?.map(name => ({
      "@type": "Person",
      "name": name
    })),
    "actor": show.actor?.map(name => ({
      "@type": "Person",
      "name": name
    })),
    "genre": show.genre,
    "potentialAction": {
      "@type": "WatchAction",
      "target": `${baseUrl}/tv/${show.id}`
    }
  };
}

export function generateAnimeStructuredData(anime: AnimeData) {
  const baseUrl = "https://animehubinsider.com";
  
  return {
    "@context": "https://schema.org",
    "@type": "TVSeries",
    "name": anime.title,
    "description": anime.description,
    "image": anime.image ? (anime.image.startsWith('http') ? anime.image : `${baseUrl}${anime.image}`) : undefined,
    "url": `${baseUrl}/anime/${anime.id}`,
    "datePublished": anime.datePublished,
    "dateModified": anime.dateModified,
    "genre": anime.genre,
    "numberOfEpisodes": anime.episodes,
    "productionCompany": anime.studio ? {
      "@type": "Organization",
      "name": anime.studio
    } : undefined,
    "keywords": `anime, ${anime.genre?.join(', ')}, ${anime.studio}, ${anime.year}`,
    "potentialAction": {
      "@type": "WatchAction",
      "target": `${baseUrl}/anime/${anime.id}`
    }
  };
}

export function generateVideoObjectStructuredData(video: {
  title: string;
  description: string;
  thumbnailUrl: string;
  uploadDate: string;
  duration?: string;
  embedUrl: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    "name": video.title,
    "description": video.description,
    "thumbnailUrl": video.thumbnailUrl,
    "uploadDate": video.uploadDate,
    "duration": video.duration,
    "embedUrl": video.embedUrl,
    "publisher": {
      "@type": "Organization",
      "name": "AnimeHubInsider"
    }
  };
}

export function generateSoftwareApplicationStructuredData() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "AnimeHubInsider Mobile App",
    "description": "Download the AnimeHubInsider mobile app to watch anime on the go. Stream your favorite anime series and movies anywhere, anytime.",
    "applicationCategory": "Entertainment",
    "operatingSystem": "Android, iOS",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "publisher": {
      "@type": "Organization",
      "name": "AnimeHubInsider"
    },
    "downloadUrl": "https://animehubinsider.com/download",
    "softwareVersion": "1.0.0",
    "fileSize": "50MB",
    "screenshot": "https://animehubinsider.com/images/app-screenshot.jpg"
  };
}