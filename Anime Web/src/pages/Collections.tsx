import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCollections } from '../hooks/useCollections';
import SEOHead from '../components/SEOHead';
import CollectionModal from '../components/CollectionModal';
import Modal from '../components/Modal';
import { generateWebsiteStructuredData } from '../utils/structuredData';
import { createAnimeDetailUrl } from '../utils/slugUtils';
import type { Collection, AnimeItem } from '../services/collectionsService';

const Collections = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title' | 'size'>('newest');
  const [selectedCollection, setSelectedCollection] = useState<Collection | null>(null);
  const [showCollectionDetail, setShowCollectionDetail] = useState(false);
  
  const {
    collections,
    loading,
    error,
    createCollection,
    deleteCollection,
  } = useCollections();

  // Get sorted collections based on current sort option
  const sortedCollections = collections.sort((a, b) => {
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

  const handleCreateCollection = (collectionData: { title: string; description: string; isPrivate: boolean }) => {
    const newCollection = createCollection(collectionData);
    if (newCollection) {
      setShowCreateModal(false);
    }
  };

  const handleDeleteCollection = (id: number) => {
    if (window.confirm('Are you sure you want to delete this collection?')) {
      deleteCollection(id);
    }
  };

  const handleOpenCollection = (collection: Collection) => {
    setSelectedCollection(collection);
    setShowCollectionDetail(true);
  };

  const handleCloseCollectionDetail = () => {
    setSelectedCollection(null);
    setShowCollectionDetail(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 pt-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-white text-xl">Loading collections...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 pt-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-red-500 text-xl">Error: {error}</div>
          </div>
        </div>
      </div>
    );
  }

  // SEO data
  const pageTitle = "My Collections - Manage Your Anime Lists";
  const pageDescription = "Manage your personal anime collections. Create, organize, and track your favorite anime series and movies in custom lists.";
  const pageKeywords = "anime collections, anime lists, my anime, anime tracker, anime watchlist, personal anime library, anime organization";
  
  // Structured data
  const websiteStructuredData = generateWebsiteStructuredData();

  return (
    <div className="min-h-screen bg-gray-900 pt-20 px-4 sm:px-6 lg:px-8">
      <SEOHead
        title={pageTitle}
        description={pageDescription}
        keywords={pageKeywords}
        canonical="/collections"
        type="website"
        structuredData={[websiteStructuredData]}
      />
      
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-white">My Collections</h1>
          <div className="flex items-center gap-4">
            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'title' | 'size')}
              className="bg-gray-800 text-white px-3 py-2 rounded-lg border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="title">By Title</option>
              <option value="size">By Size</option>
            </select>
            
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create New
            </button>
          </div>
        </div>

        {/* Collections Grid */}
        {sortedCollections.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 text-lg mb-4">No collections yet</div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors duration-200"
            >
              Create Your First Collection
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {sortedCollections.map(collection => (
            <div 
              key={collection.id} 
              className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-750 transition-all duration-200 group cursor-pointer"
              onClick={() => handleOpenCollection(collection)}
            >
              {/* Collection Images Grid */}
              <div className="relative h-48 bg-gray-700">
                <div className="grid grid-cols-2 gap-1 h-full p-2">
                  {collection.animeList.slice(0, 4).map((anime, index) => (
                    <div key={anime.id} className="relative overflow-hidden rounded">
                      <img
                        src={anime.image}
                        alt={anime.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = 'https://via.placeholder.com/300x400/374151/9CA3AF?text=No+Image';
                        }}
                      />
                      {index === 3 && collection.animeList.length > 4 && (
                        <div className="absolute inset-0 bg-black bg-opacity-70 flex items-center justify-center">
                          <span className="text-white font-bold text-lg">
                            +{collection.animeList.length - 4}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                
                {/* Delete Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteCollection(collection.id);
                  }}
                  className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>

              {/* Collection Info */}
              <div className="p-4">
                <h3 className="text-white font-semibold text-lg mb-2 line-clamp-2">
                  {collection.title}
                </h3>
                <div className="flex items-center justify-between text-sm text-gray-400">
                  <span>{collection.animeList.length} anime</span>
                  <span>{new Date(collection.createdDate).toLocaleDateString()}</span>
                </div>
                {collection.isPrivate && (
                  <div className="mt-2">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-700 text-gray-300">
                      <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      Private
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
          </div>
        )}

        {/* Show More Button */}
        <div className="text-center mb-12">
          <button className="bg-white hover:bg-gray-100 text-gray-900 px-8 py-3 rounded-lg font-medium transition-colors duration-200">
            Show More
          </button>
        </div>
      </div>

      {/* Create Collection Modal */}
      {showCreateModal && (
        <CollectionModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateCollection}
        />
      )}

      {/* Collection Detail Modal */}
      {showCollectionDetail && selectedCollection && (
        <Modal isOpen={showCollectionDetail} onClose={handleCloseCollectionDetail}>
          <div className="bg-gray-900 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-2">{selectedCollection.title}</h2>
                  <p className="text-gray-400">{selectedCollection.animeList.length} anime in this collection</p>
                  {selectedCollection.description && (
                    <p className="text-gray-300 mt-2">{selectedCollection.description}</p>
                  )}
                </div>
                <button
                  onClick={handleCloseCollectionDetail}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Anime Grid */}
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {selectedCollection.animeList.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-400 text-lg">No anime in this collection yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {selectedCollection.animeList.map((anime: AnimeItem) => (
                    <Link
                      key={anime.id}
                      to={createAnimeDetailUrl(anime.title, anime.id)}
                      className="group block"
                      onClick={handleCloseCollectionDetail}
                    >
                      <div className="bg-gray-800 rounded-lg overflow-hidden hover:bg-gray-750 transition-all duration-200">
                        <div className="aspect-[3/4] relative overflow-hidden">
                          <img
                            src={anime.image}
                            alt={anime.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = 'https://via.placeholder.com/300x400/374151/9CA3AF?text=No+Image';
                            }}
                          />
                        </div>
                        <div className="p-3">
                          <h3 className="text-white font-medium text-sm line-clamp-2 mb-1">
                            {anime.title}
                          </h3>
                          <div className="flex items-center justify-between text-xs text-gray-400">
                            {anime.year && <span>{anime.year}</span>}
                            {anime.score && <span>★ {anime.score}</span>}
                          </div>
                          {anime.format && (
                            <span className="inline-block mt-1 px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded">
                              {anime.format}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Collections;