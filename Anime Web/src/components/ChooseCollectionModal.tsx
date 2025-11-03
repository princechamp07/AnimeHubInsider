import React, { useState } from 'react';
import Modal from './Modal';

interface Collection {
  id: string;
  title: string;
  description: string;
  isPrivate: boolean;
  animeCount: number;
  thumbnail?: string;
}

interface ChooseCollectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCollection: (collectionId: string) => void;
  onCreateNew: () => void;
  collections: Collection[];
}

const ChooseCollectionModal: React.FC<ChooseCollectionModalProps> = ({ 
  isOpen, 
  onClose, 
  onSelectCollection, 
  onCreateNew,
  collections 
}) => {
  const [selectedCollection, setSelectedCollection] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCollection) {
      onSelectCollection(selectedCollection);
      setSelectedCollection('');
      onClose();
    }
  };

  const handleClose = () => {
    setSelectedCollection('');
    onClose();
  };

  const handleCreateNew = () => {
    setSelectedCollection('');
    onClose();
    onCreateNew();
  };

  // Mock anime thumbnails for demonstration
  const getAnimeThumbnail = (index: number) => {
    const thumbnails = [
      'https://cdn.myanimelist.net/images/anime/1208/94745t.jpg', // Attack on Titan
      'https://cdn.myanimelist.net/images/anime/1286/99889t.jpg', // Demon Slayer
      'https://cdn.myanimelist.net/images/anime/1935/127974t.jpg', // Jujutsu Kaisen
      'https://cdn.myanimelist.net/images/anime/1223/96541t.jpg', // Your Name
    ];
    return thumbnails[index % thumbnails.length];
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose}>
      <div className="bg-gray-800 rounded-2xl shadow-2xl p-8 w-full max-w-md mx-4">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">Choose Collection</h2>
          <p className="text-gray-400">Select where to add this anime</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Create New Collection Button */}
          <button
            type="button"
            onClick={handleCreateNew}
            className="w-full flex items-center justify-center px-4 py-4 border-2 border-dashed border-gray-600 rounded-xl text-gray-400 hover:border-blue-500 hover:text-blue-400 transition-colors group"
          >
            <svg className="w-6 h-6 mr-3 group-hover:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Create Collection
          </button>

          {/* Collections List */}
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {collections.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400 mb-4">No collections yet</p>
                <p className="text-sm text-gray-500">Create your first collection to get started</p>
              </div>
            ) : (
              collections.map((collection, index) => (
                <label
                  key={collection.id}
                  className={`flex items-center p-4 border rounded-xl cursor-pointer transition-colors ${
                    selectedCollection === collection.id
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-gray-600 hover:border-gray-500 hover:bg-gray-700/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="collection"
                    value={collection.id}
                    checked={selectedCollection === collection.id}
                    onChange={(e) => setSelectedCollection(e.target.value)}
                    className="sr-only"
                  />
                  
                  {/* Collection Thumbnail */}
                  <div className="flex-shrink-0 w-12 h-12 bg-gray-700 rounded-lg overflow-hidden mr-4">
                    <img
                      src={collection.thumbnail || getAnimeThumbnail(index)}
                      alt={collection.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDgiIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCA0OCA0OCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQ4IiBoZWlnaHQ9IjQ4IiBmaWxsPSIjMzc0MTUxIi8+CjxwYXRoIGQ9Ik0yNCAzNkMzMC42Mjc0IDM2IDM2IDMwLjYyNzQgMzYgMjRDMzYgMTcuMzcyNiAzMC42Mjc0IDEyIDI0IDEyQzE3LjM3MjYgMTIgMTIgMTcuMzcyNiAxMiAyNEMxMiAzMC42Mjc0IDE3LjM3MjYgMzYgMjQgMzZaIiBzdHJva2U9IiM2QjcyODAiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+CjxwYXRoIGQ9Ik0yNCAyOEMyNi4yMDkxIDI4IDI4IDI2LjIwOTEgMjggMjRDMjggMjEuNzkwOSAyNi4yMDkxIDIwIDI0IDIwQzIxLjc5MDkgMjAgMjAgMjEuNzkwOSAyMCAyNEMyMCAyNi4yMDkxIDIxLjc5MDkgMjggMjQgMjhaIiBzdHJva2U9IiM2QjcyODAiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+Cjwvc3ZnPgo=';
                      }}
                    />
                  </div>

                  {/* Collection Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium text-white truncate">{collection.title}</h3>
                      {collection.isPrivate && (
                        <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      )}
                    </div>
                    <p className="text-sm text-gray-400 truncate">{collection.description || 'No description'}</p>
                    <p className="text-xs text-gray-500 mt-1">{collection.animeCount} anime</p>
                  </div>

                  {/* Radio Button Indicator */}
                  <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 ml-3 ${
                    selectedCollection === collection.id
                      ? 'border-blue-500 bg-blue-500'
                      : 'border-gray-400'
                  }`}>
                    {selectedCollection === collection.id && (
                      <div className="w-full h-full rounded-full bg-white scale-50"></div>
                    )}
                  </div>
                </label>
              ))
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-4 py-3 border border-gray-600 text-gray-300 rounded-xl hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!selectedCollection}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800"
            >
              Add to Collection
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default ChooseCollectionModal;