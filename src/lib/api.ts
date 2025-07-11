// src/api/aniListAPI.ts
import axios from "axios";


export interface Anime {
  id: string;
  title: {
    romaji: string;
    english?: string;
    native?: string;
  };
  coverImage: {
    large: string;
  };
}




const API_URL = "https://animehubinsider.com/anilist-proxy.php";

// Helper function for GraphQL requests using Axios
export async function fetchFromAniList(query: string, variables = {}) {
  try {
    const response = await axios.post(API_URL, {
      query,
      variables,
    }, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (response.data.errors) {
      console.error("GraphQL Errors:", response.data.errors);
      throw new Error(response.data.errors[0]?.message || "GraphQL Error");
    }

    return response.data.data;
  } catch (error) {
    console.error("Error fetching from AniList:", error);
    return { Page: { media: [] }, Media: null };
  }
}

// Cache helper functions
export function setCache(key: string, data: any) {
  if (typeof window !== "undefined") {
    const cacheData = { timestamp: Date.now(), data };
    localStorage.setItem(key, JSON.stringify(cacheData));
  }
}

export function getCache(key: string, maxAgeInMs: number) {
  if (typeof window === "undefined") return null;

  const cache = localStorage.getItem(key);
  if (!cache) return null;

  const { timestamp, data } = JSON.parse(cache);
  if (Date.now() - timestamp < maxAgeInMs) {
    return data;
  } else {
    localStorage.removeItem(key);
    return null;
  }
}

// Fetch ongoing anime series
export async function fetchOngoingSeries() {
  const cacheKey = "ongoingSeries";
  const cache = getCache(cacheKey, 60 * 60 * 1000); // 1 hour

  if (cache) {
    return cache;
  }

  const query = `
    {
      Page(perPage: 12) {
        media(type: ANIME, status: RELEASING, sort: POPULARITY_DESC) {
          id
          title {
            romaji
            english
          }
          coverImage {
            large
          }
          nextAiringEpisode {
            episode
            airingAt
          }
          episodes
          genres
          averageScore
        }
      }
    }
  `;

  const data = await fetchFromAniList(query);
  const media = data.Page.media;

  setCache(cacheKey, media);
  return media;
}

// Fetch latest episodes
export async function fetchLatestEpisodes() {
  const cacheKey = "latestEpisodes";
  const cache = getCache(cacheKey, 60 * 60 * 1000); // 1 hour

  if (cache) {
    return cache;
  }

  const query = `
    {
      Page(perPage: 20) {
        media(type: ANIME, sort: UPDATED_AT_DESC) {
          id
          title {
            romaji
            english
          }
          coverImage {
            large
          }
          episodes
          genres
          averageScore
          seasonYear
        }
      }
    }
  `;

  const data = await fetchFromAniList(query);
  let media = data.Page.media;

  // Exclude anime with Hentai or Ecchi genres
  media = media.filter(
    (anime: any) =>
      !anime.genres.includes("Hentai") && !anime.genres.includes("Ecchi")
  );

  setCache(cacheKey, media);
  return media;
}


// Fetch popular anime this week
export async function fetchPopularThisWeek() {
  const cacheKey = "popularWeek";
  const cache = getCache(cacheKey, 60 * 60 * 1000); // 1 hour

  if (cache) {
    return cache;
  }

  const query = `
    {
      Page(perPage: 12) {
        media(type: ANIME, sort: TRENDING_DESC) {
          id
          title {
            romaji
            english
          }
          coverImage {
            large
          }
          episodes
          genres
          averageScore
          seasonYear
        }
      }
    }
  `;

  const data = await fetchFromAniList(query);
  const media = data.Page.media;

  setCache(cacheKey, media);
  return media;
}

// Fetch anime movies
export async function fetchAnimeMovies() {
  const cacheKey = "animeMovies";
  const cache = getCache(cacheKey, 60 * 60 * 1000); // 1 hour

  if (cache) {
    return cache;
  }

  const query = `
    {
      Page(perPage: 12) {
        media(type: ANIME, format: MOVIE, sort: POPULARITY_DESC) {
          id
          title {
            romaji
            english
          }
          coverImage {
            large
          }
          genres
          averageScore
          seasonYear
        }
      }
    }
  `;

  const data = await fetchFromAniList(query);
  const media = data.Page.media;

  setCache(cacheKey, media);
  return media;
}

// Fetch anime details by ID
export async function fetchAnimeDetails(id: string) {
  try {
    const query = `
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
          }
          bannerImage
          description(asHtml: false)
          episodes
          nextAiringEpisode {
            episode
            airingAt
          }
          status
          seasonYear
          averageScore
          genres
          duration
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
          relations {
            edges {
              relationType(version: 2)
              node {
                id
                title {
                  romaji
                }
                coverImage {
                  large
                }
                episodes
                type
                format
              }
            }
          }
          studios {
            nodes {
              name
            }
          }
        }
      }
    `;

    const variables = { id: parseInt(id) };

    const data = await fetchFromAniList(query, variables);

    if (!data || !data.Media) {
      console.error("No media data returned for ID:", id);
      return null;
    }

    return data.Media;
  } catch (error) {
    console.error(`Error fetching anime details for ID ${id}:`, error);
    return null;
  }
}


// Search anime by query
export async function searchMedia(query: string, genres: string[] = [], format: string = '') {
  const searchQuery = `
    query ($search: String, $genre_in: [String], $format: MediaFormat) {
      Page(perPage: 24) {
        media(type: ANIME, search: $search, genre_in: $genre_in, format: $format) {
          id
          title {
            romaji
            english
          }
          coverImage {
            large
          }
          episodes
          genres
          averageScore
          seasonYear
        }
      }
    }
  `;

  const variables: Record<string, any> = {
    search: query || undefined,
    genre_in: genres.length > 0 ? genres : undefined,
    format: format && format !== 'all' ? format.toUpperCase() : undefined,
  };

  const data = await fetchFromAniList(searchQuery, variables);
  return data.Page.media;
}


// Fetch anime by genre


export async function fetchMediaByGenre(genre: string) {
  
  const query = `
    {
      Page(perPage: 24) {
        media(type: ANIME, genre_in: ["${genre}"], sort: POPULARITY_DESC) {
          id
          title {
            romaji
            english
          }
          coverImage {
            large
          }
          episodes
          genres
          averageScore
          seasonYear
        }
      }
    }
  `;

  const data = await fetchFromAniList(query);
  return {
    name: genre,
    items: data.Page.media,
  };
}

// Fetch all genres
type Genre = {
  id: string;
  name: string;
  count?: number; // optional because it's added later
};

export async function fetchGenres() {
  const cacheKey = "genres";
  const cache = getCache(cacheKey, 24 * 60 * 60 * 1000); // 24 hours

  if (cache) {
    return cache;
  }

  const genres: Genre[] = [
    { id: "action", name: "Action" },
    { id: "adventure", name: "Adventure" },
    { id: "comedy", name: "Comedy" },
    { id: "drama", name: "Drama" },
    { id: "ecchi", name: "Ecchi" },
    { id: "fantasy", name: "Fantasy" },
    { id: "horror", name: "Horror" },
    { id: "mahou_shoujo", name: "Mahou Shoujo" },
    { id: "mecha", name: "Mecha" },
    { id: "music", name: "Music" },
    { id: "mystery", name: "Mystery" },
    { id: "psychological", name: "Psychological" },
    { id: "romance", name: "Romance" },
    { id: "sci_fi", name: "Sci-Fi" },
    { id: "slice_of_life", name: "Slice of Life" },
    { id: "sports", name: "Sports" },
    { id: "supernatural", name: "Supernatural" },
    { id: "thriller", name: "Thriller" },
  ];

  for (const genre of genres) {
    const query = `
      {
        Page {
          media(type: ANIME, genre_in: ["${genre.name}"], sort: POPULARITY_DESC) {
            id
          }
        }
      }
    `;

    try {
      const data = await fetchFromAniList(query);
      genre.count = data.Page.media.length;
    } catch (error) {
      console.error(`Error fetching count for genre ${genre.name}:`, error);
      genre.count = 0;
    }
  }

  setCache(cacheKey, genres);
  return genres;
}

// Favorites management
export function getFavorites() {
  if (typeof window === "undefined") return [];
  return JSON.parse(localStorage.getItem("favorites") || "[]");
}

export function toggleFavorite(anime: Anime)  {
  if (typeof window === "undefined") return false;

  let favorites = getFavorites();
  const isFavorite = favorites.some((fav: any) => fav.id === anime.id);

  if (isFavorite) {
    favorites = favorites.filter((fav: any) => fav.id !== anime.id);
  } else {
    favorites.push({
      id: anime.id,
      slug: anime.title.romaji
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, ""),
      title: anime.title.romaji,
      cover: anime.coverImage.large,
    });
    
  }

  localStorage.setItem("favorites", JSON.stringify(favorites));
  return !isFavorite;
}

export function isFavorite(id: string) {
  if (typeof window === "undefined") return false;

  const favorites = getFavorites();
  return favorites.some((fav: any) => fav.id === id);
}

export function clearFavorites() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("favorites");
}

// Watch history management
export function saveWatchProgress(animeId: string, episode: number) {
  if (typeof window === "undefined") return;
  localStorage.setItem(`watching-${animeId}`, episode.toString());
}

export function getWatchProgress(animeId: string) {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(`watching-${animeId}`);
}

// Calculate time until next episode



// Fetch related media
export async function fetchRelatedMedia(mediaId: string, type = "ANIME") {
  const query = `
    {
      Media(id: ${mediaId}, type: ${type}) {
        relations {
          edges {
            relationType(version: 2)
            node {
              id
              title {
                romaji
              }
              coverImage {
                large
              }
              type
              format
            }
          }
        }
      }
    }
  `;

  try {
    const data = await fetchFromAniList(query);
    const related = data.Media.relations.edges.map((edge: any) => edge.node);
    return related;
  } catch (error) {
    console.error("Failed to fetch related media:", error);
    return [];
  }
}
