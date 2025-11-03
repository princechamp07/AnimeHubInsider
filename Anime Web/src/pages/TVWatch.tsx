import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTVShowDetails } from '../hooks/useDetailedContent';

const TVWatch = () => {
  const { id, season, episode } = useParams();
  const navigate = useNavigate();
  const [playerLoading, setPlayerLoading] = useState(true);
  const [selectedServer, setSelectedServer] = useState<'vidsrc_pk' | 'tmdb' | 'vidsrc_v2' | 'vidsrc_v3'>('vidsrc_pk');
  const [selectedLanguage, setSelectedLanguage] = useState<'en' | 'hi'>('en');
  const [showSeasonsEpisodes, setShowSeasonsEpisodes] = useState(false);

  // Get TV show details
  const { details: tvShow, loading, error } = useTVShowDetails(parseInt(id || '0'));

  // Parse season and episode numbers
  const seasonNumber = parseInt(season || '1');
  const episodeNumber = parseInt(episode || '1');

  // Generate the embedded HTML for direct video player (no ads)
  const generateEmbeddedHTML = (videoUrl: string) => {
    return `
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>TV Show Player</title>
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <style>
    html,
    body {
      height: 100%;
      margin: 0;
      background: #000;
      overflow: hidden;
    }

    .player {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: #000;
      border: none;
      border-radius: 0;
      overflow: hidden;
    }

    iframe {
      width: 100%;
      height: 100%;
      border: none;
    }
  </style>
</head>
<body>
  <div class="player">
    <iframe src="${videoUrl}" allowfullscreen></iframe>
  </div>
</body>
</html>
    `;
  };

  // Function to get TV show URL based on selected server and language
  const getTVShowUrl = () => {
    const langParam = selectedLanguage === 'hi' ? '&lang=hi' : '';
    
    switch (selectedServer) {
      case 'vidsrc_pk':
        // VidSrc.pk - prefer IMDB ID if available, fallback to TMDB ID
        if (tvShow?.external_ids?.imdb_id) {
          return `https://embed.vidsrc.pk/tv/${tvShow.external_ids.imdb_id}/${seasonNumber}-${episodeNumber}`;
        }
        return `https://embed.vidsrc.pk/tv/${id}/${seasonNumber}-${episodeNumber}`;
      
      case 'vidsrc_v2':
        if (tvShow?.external_ids?.imdb_id) {
          return `https://vidsrc.cc/v2/embed/tv/${tvShow.external_ids.imdb_id}/${seasonNumber}/${episodeNumber}?autoPlay=false`;
        }
        return `https://vidsrc.cc/v2/embed/tv/${id}/${seasonNumber}/${episodeNumber}?autoPlay=false`;
      
      case 'vidsrc_v3':
        if (tvShow?.external_ids?.imdb_id) {
          return `https://vidsrc.cc/v3/embed/tv/${tvShow.external_ids.imdb_id}/${seasonNumber}/${episodeNumber}?autoPlay=false`;
        }
        return `https://vidsrc.cc/v3/embed/tv/${id}/${seasonNumber}/${episodeNumber}?autoPlay=false`;
      
      case 'tmdb':
      default:
        return `https://uembed.xyz/?id=${id}&season=${seasonNumber}&episode=${episodeNumber}${langParam}`;
    }
  };

  const tvShowUrl = getTVShowUrl();

  useEffect(() => {
    setPlayerLoading(true);
    const timer = setTimeout(() => {
      setPlayerLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, [selectedServer, selectedLanguage]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-500 mx-auto"></div>
          <p className="text-white mt-4 text-lg">Loading TV show details...</p>
        </div>
      </div>
    );
  }

  if (error || !tvShow) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-4">TV Show Not Found</h1>
          <p className="text-gray-400 mb-8">
            {error || "The TV show you're looking for doesn't exist."}
          </p>
          <Link
            to="/"
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg transition-colors"
          >
            Go Back Home
          </Link>
        </div>
      </div>
    );
  }

  const title = tvShow.name;

  // Get current season info
  const currentSeason = tvShow.seasons?.find(s => s.season_number === seasonNumber);

  // Navigation helper functions
  const goToPreviousEpisode = () => {
    if (episodeNumber > 1) {
      navigate(`/watch-tv/${id}/${seasonNumber}/${episodeNumber - 1}`);
    } else if (seasonNumber > 1) {
      // Go to last episode of previous season
      const prevSeason = tvShow.seasons?.find(s => s.season_number === seasonNumber - 1);
      if (prevSeason) {
        navigate(`/watch-tv/${id}/${seasonNumber - 1}/${prevSeason.episode_count}`);
      }
    }
  };

  const goToNextEpisode = () => {
    if (currentSeason && episodeNumber < currentSeason.episode_count) {
      navigate(`/watch-tv/${id}/${seasonNumber}/${episodeNumber + 1}`);
    } else {
      // Go to first episode of next season
      const nextSeason = tvShow.seasons?.find(s => s.season_number === seasonNumber + 1);
      if (nextSeason) {
        navigate(`/watch-tv/${id}/${seasonNumber + 1}/1`);
      }
    }
  };

  // Check if navigation is available
  const hasPreviousEpisode = episodeNumber > 1 || (seasonNumber > 1 && tvShow.seasons?.some(s => s.season_number === seasonNumber - 1));
  const hasNextEpisode = (currentSeason && episodeNumber < currentSeason.episode_count) || tvShow.seasons?.some(s => s.season_number === seasonNumber + 1);

  return (
    <div className="fixed inset-0 bg-black">
      {/* Navigation Controls Overlay */}
      <div className="absolute top-0 left-0 right-0 z-50">
        <div className="p-2 sm:p-4">
          {/* Top Row: Back Button and Title */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-3 sm:mb-4">
            <Link
              to={`/tv/${id}`}
              className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-white px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg transition-colors text-xs sm:text-sm w-fit"
            >
              <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span className="hidden sm:inline">Back</span>
              <span className="sm:hidden">←</span>
            </Link>
            <div className="text-white min-w-0 flex-1">
              <h1 className="text-sm sm:text-lg font-bold truncate">{title}</h1>
              <p className="text-xs sm:text-sm text-gray-300">S{seasonNumber}E{episodeNumber}</p>
            </div>
          </div>

          {/* Server Selection Row */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-3 mb-2 sm:mb-4">
            <span className="text-white text-xs sm:text-sm whitespace-nowrap">Server:</span>
            {[
              { key: 'vidsrc_pk', label: 'Default', color: 'bg-blue-600' },
              { key: 'tmdb', label: 'Server 1', color: 'bg-gray-600' },
              { key: 'vidsrc_v2', label: 'Server 2', color: 'bg-green-600' },
              { key: 'vidsrc_v3', label: 'Server 3', color: 'bg-purple-600' }
            ].map((server) => (
              <button
                key={server.key}
                onClick={() => setSelectedServer(server.key as 'vidsrc_pk' | 'tmdb' | 'vidsrc_v2' | 'vidsrc_v3')}
                className={`px-2 sm:px-3 py-1 rounded text-xs sm:text-sm font-medium transition-colors ${
                  selectedServer === server.key
                    ? `${server.color} text-white`
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {server.label}
              </button>
            ))}
          </div>

          {/* Language Selection Row */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-3 mb-2 sm:mb-4">
            <span className="text-white text-xs sm:text-sm whitespace-nowrap">Lang:</span>
            <button
              onClick={() => setSelectedLanguage('en')}
              className={`px-2 sm:px-3 py-1 rounded text-xs sm:text-sm font-medium transition-colors ${
                selectedLanguage === 'en'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setSelectedLanguage('hi')}
              className={`px-2 sm:px-3 py-1 rounded text-xs sm:text-sm font-medium transition-colors ${
                selectedLanguage === 'hi'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              HI
            </button>
          </div>

          {/* Bottom Row: Episode Navigation and Seasons/Episodes Selector */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 sm:gap-4">
            {/* Previous/Next Episode Buttons */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={goToPreviousEpisode}
                disabled={!hasPreviousEpisode}
                className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg font-medium transition-colors text-xs sm:text-sm ${
                  hasPreviousEpisode
                    ? 'bg-purple-600 hover:bg-purple-700 text-white'
                    : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                }`}
              >
                <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                <span className="hidden sm:inline">Previous</span>
                <span className="sm:hidden">Prev</span>
              </button>
              
              <button
                onClick={goToNextEpisode}
                disabled={!hasNextEpisode}
                className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg font-medium transition-colors text-xs sm:text-sm ${
                  hasNextEpisode
                    ? 'bg-purple-600 hover:bg-purple-700 text-white'
                    : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                }`}
              >
                <span className="hidden sm:inline">Next</span>
                <span className="sm:hidden">Next</span>
                <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            {/* Seasons & Episodes Selector Button */}
            <button
              onClick={() => setShowSeasonsEpisodes(!showSeasonsEpisodes)}
              className="flex items-center justify-center gap-1 sm:gap-2 bg-blue-600 hover:bg-blue-700 text-white px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg font-medium transition-colors text-xs sm:text-sm"
            >
              <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
              <span className="hidden sm:inline">Seasons & Episodes</span>
              <span className="sm:hidden">S&E</span>
            </button>
          </div>

          {/* Seasons & Episodes Dropdown */}
          {showSeasonsEpisodes && (
            <div className="mt-4 border-t border-gray-700 pt-4 max-h-64 overflow-y-auto">
              {/* Seasons */}
              {tvShow.seasons && tvShow.seasons.length > 1 && (
                <div className="mb-4">
                  <h4 className="text-white font-medium mb-2">Seasons</h4>
                  <div className="flex flex-wrap gap-2">
                    {tvShow.seasons
                      .filter(season => season.season_number > 0)
                      .map((season) => (
                      <Link
                        key={season.season_number}
                        to={`/watch-tv/${id}/${season.season_number}/1`}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          season.season_number === seasonNumber
                            ? 'bg-purple-600 text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                      >
                        Season {season.season_number}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Episodes */}
              {currentSeason && (
                <div>
                  <h4 className="text-white font-medium mb-2">Episodes - Season {seasonNumber}</h4>
                  <div className="flex flex-wrap gap-2">
                    {Array.from({ length: currentSeason.episode_count }, (_, i) => i + 1).map((ep) => (
                      <Link
                        key={ep}
                        to={`/watch-tv/${id}/${seasonNumber}/${ep}`}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          ep === episodeNumber
                            ? 'bg-purple-600 text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                      >
                        {ep}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Full Screen Video Player */}
      <div className="w-full h-full">
        {playerLoading && (
          <div className="w-full h-full bg-black flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-500 mx-auto"></div>
              <p className="text-white mt-4">Loading player...</p>
            </div>
          </div>
        )}
        
        <div 
          className={`w-full h-full ${playerLoading ? 'hidden' : 'block'}`}
          dangerouslySetInnerHTML={{ 
            __html: generateEmbeddedHTML(tvShowUrl) 
          }}
        />
      </div>
    </div>
  );
};

export default TVWatch;