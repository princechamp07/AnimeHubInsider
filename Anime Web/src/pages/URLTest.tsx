import React from 'react';
import { generateAnimeSlug, createWatchUrl, createAnimeDetailUrl } from '../utils/slugUtils';

const URLTest: React.FC = () => {
  // Test data
  const testAnime = {
    title: "Da Xia Qing Shang Gong",
    id: 191978
  };

  const animeSlug = generateAnimeSlug(testAnime.title, testAnime.id);
  const watchUrl = createWatchUrl(testAnime.title, testAnime.id);
  const detailUrl = createAnimeDetailUrl(testAnime.title, testAnime.id);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">URL Generation Test</h1>
        
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-2xl font-semibold mb-4">Test Anime: {testAnime.title}</h2>
          <p className="text-gray-300 mb-4">ID: {testAnime.id}</p>
          
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-medium text-blue-400 mb-2">Generated Slug:</h3>
              <code className="bg-gray-700 px-3 py-1 rounded text-green-400">{animeSlug}</code>
            </div>
            
            <div>
              <h3 className="text-lg font-medium text-blue-400 mb-2">Watch URL:</h3>
              <code className="bg-gray-700 px-3 py-1 rounded text-green-400">{watchUrl}</code>
            </div>
            
            <div>
              <h3 className="text-lg font-medium text-blue-400 mb-2">Detail URL:</h3>
              <code className="bg-gray-700 px-3 py-1 rounded text-green-400">{detailUrl}</code>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-2xl font-semibold mb-4">Expected vs Current</h2>
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-medium text-red-400 mb-2">❌ Incorrect (old format):</h3>
              <code className="bg-gray-700 px-3 py-1 rounded text-red-400">
                https://animehubinsider.com/watch/da-xia-qing-shang-gong/191978
              </code>
            </div>
            
            <div>
              <h3 className="text-lg font-medium text-green-400 mb-2">✅ Correct (new format):</h3>
              <code className="bg-gray-700 px-3 py-1 rounded text-green-400">
                https://animehubinsider.com/watch/da-xia-qing-shang-gong-191978
              </code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default URLTest;