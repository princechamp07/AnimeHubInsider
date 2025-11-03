export interface AnimeItem {
  id: number;
  title: string;
  image: string;
  year?: number;
  format?: string;
  score?: number;
}

export interface Collection {
  id: number;
  title: string;
  description?: string;
  animeList: AnimeItem[];
  isPrivate: boolean;
  createdDate: string;
  updatedDate: string;
}

const COLLECTIONS_STORAGE_KEY = 'anime_collections';

// Get all collections from localStorage
export const getCollections = (): Collection[] => {
  try {
    const stored = localStorage.getItem(COLLECTIONS_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error loading collections:', error);
    return [];
  }
};

// Save collections to localStorage
export const saveCollections = (collections: Collection[]): void => {
  try {
    localStorage.setItem(COLLECTIONS_STORAGE_KEY, JSON.stringify(collections));
  } catch (error) {
    console.error('Error saving collections:', error);
  }
};

// Create a new collection
export const createCollection = (collectionData: {
  title: string;
  description?: string;
  isPrivate: boolean;
}): Collection => {
  const collections = getCollections();
  const newId = Math.max(0, ...collections.map(c => c.id)) + 1;
  
  const newCollection: Collection = {
    id: newId,
    title: collectionData.title,
    description: collectionData.description || '',
    animeList: [],
    isPrivate: collectionData.isPrivate,
    createdDate: new Date().toISOString(),
    updatedDate: new Date().toISOString(),
  };

  const updatedCollections = [...collections, newCollection];
  saveCollections(updatedCollections);
  
  return newCollection;
};

// Update an existing collection
export const updateCollection = (id: number, updates: Partial<Collection>): Collection | null => {
  const collections = getCollections();
  const index = collections.findIndex(c => c.id === id);
  
  if (index === -1) return null;
  
  const updatedCollection = {
    ...collections[index],
    ...updates,
    updatedDate: new Date().toISOString(),
  };
  
  collections[index] = updatedCollection;
  saveCollections(collections);
  
  return updatedCollection;
};

// Delete a collection
export const deleteCollection = (id: number): boolean => {
  const collections = getCollections();
  const filteredCollections = collections.filter(c => c.id !== id);
  
  if (filteredCollections.length === collections.length) {
    return false; // Collection not found
  }
  
  saveCollections(filteredCollections);
  return true;
};

// Add anime to a collection
export const addAnimeToCollection = (collectionId: number, anime: AnimeItem): boolean => {
  const collections = getCollections();
  const collection = collections.find(c => c.id === collectionId);
  
  if (!collection) return false;
  
  // Check if anime is already in the collection
  const exists = collection.animeList.some(a => a.id === anime.id);
  if (exists) return false;
  
  collection.animeList.push(anime);
  collection.updatedDate = new Date().toISOString();
  
  saveCollections(collections);
  return true;
};

// Remove anime from a collection
export const removeAnimeFromCollection = (collectionId: number, animeId: number): boolean => {
  const collections = getCollections();
  const collection = collections.find(c => c.id === collectionId);
  
  if (!collection) return false;
  
  const initialLength = collection.animeList.length;
  collection.animeList = collection.animeList.filter(a => a.id !== animeId);
  
  if (collection.animeList.length === initialLength) {
    return false; // Anime not found in collection
  }
  
  collection.updatedDate = new Date().toISOString();
  saveCollections(collections);
  return true;
};

// Get a specific collection by ID
export const getCollectionById = (id: number): Collection | null => {
  const collections = getCollections();
  return collections.find(c => c.id === id) || null;
};

// Search collections by title
export const searchCollections = (query: string): Collection[] => {
  const collections = getCollections();
  const lowercaseQuery = query.toLowerCase();
  
  return collections.filter(collection =>
    collection.title.toLowerCase().includes(lowercaseQuery) ||
    (collection.description && collection.description.toLowerCase().includes(lowercaseQuery))
  );
};

// Get collections sorted by different criteria
export const getSortedCollections = (sortBy: 'newest' | 'oldest' | 'title' | 'size'): Collection[] => {
  const collections = getCollections();
  
  return [...collections].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime();
      case 'oldest':
        return new Date(a.createdDate).getTime() - new Date(b.createdDate).getTime();
      case 'title':
        return a.title.localeCompare(b.title);
      case 'size':
        return b.animeList.length - a.animeList.length;
      default:
        return 0;
    }
  });
};

// Initialize with some sample data if no collections exist
export const initializeCollections = (): void => {
  const existing = getCollections();
  if (existing.length === 0) {
    const sampleCollections: Collection[] = [
      {
        id: 1,
        title: 'My Favorites',
        description: 'A collection of my all-time favorite anime',
        animeList: [],
        isPrivate: false,
        createdDate: new Date().toISOString(),
        updatedDate: new Date().toISOString(),
      },
      {
        id: 2,
        title: 'Want to Watch',
        description: 'Anime I plan to watch in the future',
        animeList: [],
        isPrivate: false,
        createdDate: new Date().toISOString(),
        updatedDate: new Date().toISOString(),
      },
    ];
    
    saveCollections(sampleCollections);
  }
};