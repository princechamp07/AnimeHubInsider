import { useState, useEffect, useCallback } from 'react';
import type { Collection, AnimeItem } from '../services/collectionsService';
import {
  getCollections,
  createCollection as createCollectionService,
  updateCollection as updateCollectionService,
  deleteCollection as deleteCollectionService,
  addAnimeToCollection as addAnimeToCollectionService,
  removeAnimeFromCollection as removeAnimeFromCollectionService,
  searchCollections,
  getSortedCollections,
  initializeCollections,
} from '../services/collectionsService';

export const useCollections = () => {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load collections from localStorage
  const loadCollections = useCallback(() => {
    try {
      setLoading(true);
      setError(null);
      initializeCollections(); // Initialize with sample data if needed
      const loadedCollections = getCollections();
      setCollections(loadedCollections);
    } catch (err) {
      setError('Failed to load collections');
      console.error('Error loading collections:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Create a new collection
  const createCollection = useCallback((collectionData: {
    title: string;
    description?: string;
    isPrivate: boolean;
  }) => {
    try {
      const newCollection = createCollectionService(collectionData);
      setCollections(prev => [...prev, newCollection]);
      return newCollection;
    } catch (err) {
      setError('Failed to create collection');
      console.error('Error creating collection:', err);
      return null;
    }
  }, []);

  // Update an existing collection
  const updateCollection = useCallback((id: number, updates: Partial<Collection>) => {
    try {
      const updatedCollection = updateCollectionService(id, updates);
      if (updatedCollection) {
        setCollections(prev =>
          prev.map(collection =>
            collection.id === id ? updatedCollection : collection
          )
        );
        return updatedCollection;
      }
      return null;
    } catch (err) {
      setError('Failed to update collection');
      console.error('Error updating collection:', err);
      return null;
    }
  }, []);

  // Delete a collection
  const deleteCollection = useCallback((id: number) => {
    try {
      const success = deleteCollectionService(id);
      if (success) {
        setCollections(prev => prev.filter(collection => collection.id !== id));
      }
      return success;
    } catch (err) {
      setError('Failed to delete collection');
      console.error('Error deleting collection:', err);
      return false;
    }
  }, []);

  // Add anime to a collection
  const addAnimeToCollection = useCallback((collectionId: number, anime: AnimeItem) => {
    try {
      const success = addAnimeToCollectionService(collectionId, anime);
      if (success) {
        setCollections(prev =>
          prev.map(collection =>
            collection.id === collectionId
              ? { ...collection, animeList: [...collection.animeList, anime] }
              : collection
          )
        );
      }
      return success;
    } catch (err) {
      setError('Failed to add anime to collection');
      console.error('Error adding anime to collection:', err);
      return false;
    }
  }, []);

  // Remove anime from a collection
  const removeAnimeFromCollection = useCallback((collectionId: number, animeId: number) => {
    try {
      const success = removeAnimeFromCollectionService(collectionId, animeId);
      if (success) {
        setCollections(prev =>
          prev.map(collection =>
            collection.id === collectionId
              ? {
                  ...collection,
                  animeList: collection.animeList.filter(anime => anime.id !== animeId)
                }
              : collection
          )
        );
      }
      return success;
    } catch (err) {
      setError('Failed to remove anime from collection');
      console.error('Error removing anime from collection:', err);
      return false;
    }
  }, []);

  // Get a specific collection by ID
  const getCollection = useCallback((id: number) => {
    return collections.find(collection => collection.id === id) || null;
  }, [collections]);

  // Search collections
  const searchCollectionsLocal = useCallback((query: string) => {
    return searchCollections(query);
  }, []);

  // Get sorted collections
  const getSortedCollectionsLocal = useCallback((sortBy: 'newest' | 'oldest' | 'title' | 'size') => {
    return getSortedCollections(sortBy);
  }, []);

  // Load collections on mount
  useEffect(() => {
    loadCollections();
  }, [loadCollections]);

  return {
    collections,
    loading,
    error,
    createCollection,
    updateCollection,
    deleteCollection,
    addAnimeToCollection,
    removeAnimeFromCollection,
    getCollection,
    searchCollections: searchCollectionsLocal,
    getSortedCollections: getSortedCollectionsLocal,
    refreshCollections: loadCollections,
  };
};