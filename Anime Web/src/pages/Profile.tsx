import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePopularAnime } from '../hooks/useAnime';
import { type Anime, getAnimeTitle, getAnimeImage } from '../services/anilistApi';
import { createAnimeDetailUrl } from '../utils/slugUtils';
import SEOHead from '../components/SEOHead';
import { generateWebsiteStructuredData } from '../utils/structuredData';

interface UserAnimeEntry {
  anime: Anime;
  status: 'watching' | 'toWatch' | 'watched';
  progress?: number;
  score?: number;
}

const Profile = () => {
  const [activeTab, setActiveTab] = useState('watching');
  const [sortBy, setSortBy] = useState('title');
  const [showFilters, setShowFilters] = useState(false);
  const [userAnimeList, setUserAnimeList] = useState<UserAnimeEntry[]>([]);

  // Fetch popular anime to simulate user library
  const { data: popularAnimeData, loading, error } = usePopularAnime();

  // Mock user data
  const user = {
    name: 'Allowardi',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=face',
    following: 20,
    followers: 8
  };

  // Create mock user anime library from real API data
  useEffect(() => {
    if (popularAnimeData?.Page?.media) {
      const animeList = popularAnimeData.Page.media.slice(0, 15); // Take first 15 anime
      const statuses: ('watching' | 'toWatch' | 'watched')[] = ['watching', 'toWatch', 'watched'];
      
      const userLibrary: UserAnimeEntry[] = animeList.map((anime, index) => ({
        anime,
        status: statuses[index % 3], // Distribute across different statuses
        progress: Math.floor(Math.random() * (anime.episodes || 12)),
        score: Math.floor(Math.random() * 5) + 6 // Score between 6-10
      }));
      
      setUserAnimeList(userLibrary);
    }
  }, [popularAnimeData]);

  // Filter anime based on active tab
  const filteredAnime = userAnimeList.filter(entry => {
    if (activeTab === 'watching') return entry.status === 'watching';
    if (activeTab === 'toWatch') return entry.status === 'toWatch';
    if (activeTab === 'watched') return entry.status === 'watched';
    if (activeTab === 'collections') return true; // Show all for collections
    return true;
  });

  // Get counts for each tab
  const getCounts = () => {
    return {
      watching: userAnimeList.filter(entry => entry.status === 'watching').length,
      toWatch: userAnimeList.filter(entry => entry.status === 'toWatch').length,
      watched: userAnimeList.filter(entry => entry.status === 'watched').length,
      collections: 6 // Mock collections count
    };
  };

  const counts = getCounts();

  const tabs = [
    { id: 'watching', label: 'Watching', count: counts.watching, icon: '👁️' },
    { id: 'toWatch', label: 'To Watch', count: counts.toWatch, icon: '📋' },
    { id: 'watched', label: 'Watched', count: counts.watched, icon: '✅' },
    { id: 'collections', label: 'Collections', count: counts.collections, icon: '📚' }
  ];

  // SEO data
  const pageTitle = `${user.name}'s Profile - Anime Tracker`;
  const pageDescription = `View ${user.name}'s anime profile, including watching list, completed anime, and personal collections. Track anime progress and discover new series.`;
  const pageKeywords = "anime profile, user profile, anime tracker, watching list, anime progress, anime collections, personal anime library";
  
  // Structured data
  const websiteStructuredData = generateWebsiteStructuredData();

  return (
    <div className="min-h-screen bg-gray-900">
      <SEOHead
        title={pageTitle}
        description={pageDescription}
        keywords={pageKeywords}
        canonical="/profile"
        type="website"
        structuredData={[websiteStructuredData]}
      />
      
      {/* Hero Background Section */}
      <div className="relative h-80 bg-gradient-to-r from-gray-800 to-gray-700">
        <div className="absolute inset-0 bg-black bg-opacity-40"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent"></div>
        
        {/* Profile Content */}
        <div className="relative z-10 pt-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-end space-x-6 pt-16">
              {/* Profile Avatar */}
              <div className="flex-shrink-0">
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-32 h-32 rounded-full border-4 border-white shadow-lg"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = 'https://via.placeholder.com/150x150/374151/9CA3AF?text=User';
                  }}
                />
              </div>
              
              {/* Profile Info */}
              <div className="flex-1 pb-4">
                <h1 className="text-4xl font-bold text-white mb-2">{user.name}</h1>
                <div className="flex items-center space-x-6 text-gray-300">
                  <span className="text-lg">
                    <span className="font-semibold text-white">{user.following}</span> Following
                  </span>
                  <span className="text-lg">
                    <span className="font-semibold text-white">{user.followers}</span> Followers
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="max-w-7xl mx-auto">
          {/* Stats Tabs */}
          <div className="bg-gray-800 rounded-lg p-6 mb-8 shadow-lg">
            <div className="flex flex-wrap gap-4">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-3 px-6 py-3 rounded-lg transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600 hover:text-white'
                  }`}
                >
                  <span className="text-lg">{tab.icon}</span>
                  <span className="font-medium">{tab.label}</span>
                  <span className={`px-2 py-1 rounded-full text-sm font-bold ${
                    activeTab === tab.id ? 'bg-blue-700' : 'bg-gray-600'
                  }`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-gray-800 text-white px-4 py-2 rounded-lg border border-gray-700 focus:border-blue-500 focus:outline-none"
              >
                <option value="title">Sort By Title</option>
                <option value="year">Sort By Year</option>
                <option value="genre">Sort By Genre</option>
              </select>
            </div>
            
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              Filters
            </button>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">Loading your anime library...</div>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="text-center py-12">
              <div className="text-red-400 mb-4">Error: {error}</div>
            </div>
          )}

          {/* Anime Grid */}
          {!loading && !error && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 mb-12">
              {filteredAnime.map(entry => (
                <Link key={entry.anime.id} to={createAnimeDetailUrl(getAnimeTitle(entry.anime), entry.anime.id)} className="group cursor-pointer">
                  <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-gray-800 shadow-lg">
                    <img
                      src={getAnimeImage(entry.anime)}
                      alt={getAnimeTitle(entry.anime)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = 'https://via.placeholder.com/300x400/374151/9CA3AF?text=No+Image';
                      }}
                    />
                    
                    {/* Overlay */}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all duration-300 flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium">
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Anime Info */}
                  <div className="mt-3">
                    <h3 className="text-white font-medium text-sm line-clamp-2 mb-1">
                      {getAnimeTitle(entry.anime)}
                    </h3>
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span>{entry.anime.startDate?.year || 'Unknown'}</span>
                      <span>{entry.anime.genres?.[0] || entry.anime.format || 'Unknown'}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Empty State */}
          {filteredAnime.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h3 className="text-xl font-medium text-white mb-2">No anime found</h3>
              <p className="text-gray-400 mb-6">Start building your library by adding anime to your lists</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;