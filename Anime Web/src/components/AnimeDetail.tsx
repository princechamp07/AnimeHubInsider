import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAnimeDetails, useEpisodeList } from '../hooks/useAnimaHD';
import { getAnimaHDImageUrls, getAnimaHDTrailerUrl, extractYouTubeVideoId, type AnimaHDEpisode } from '../services/animahdApi';
import LazyImage from './LazyImage';
import StatusBadge from './StatusBadge';
import LanguageBadge from './LanguageBadge';

const AnimeDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { data: anime, loading, error } = useAnimeDetails(slug || '');
  const [selectedFolderId, setSelectedFolderId] = useState<string>('');
  const [selectedEpisode, setSelectedEpisode] = useState<AnimaHDEpisode | null>(null);
  const [showTrailer, setShowTrailer] = useState<boolean>(false);
  const { data: episodes, loading: episodesLoading, error: episodesError } = useEpisodeList(selectedFolderId);

  // Auto-select first folder if only one exists
  useEffect(() => {
    if (anime && anime.folders && anime.folders.length === 1 && !selectedFolderId) {
      setSelectedFolderId(anime.folders[0].folderId);
    }
  }, [anime, selectedFolderId]);

  // Auto-select first episode when episodes are loaded
  useEffect(() => {
    if (episodes && episodes.length > 0 && !selectedEpisode) {
      setSelectedEpisode(episodes[0]);
    }
  }, [episodes, selectedEpisode]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-white text-xl">Loading anime details...</p>
        </div>
      </div>
    );
  }

  if (error || !anime) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-white text-2xl mb-4">Anime Not Found</h2>
          <p className="text-gray-300 mb-6">{error || 'The requested anime could not be found.'}</p>
          <button
            onClick={() => navigate('/hindi-anime')}
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg transition-colors"
          >
            Back to Hindi Anime
          </button>
        </div>
      </div>
    );
  }

  const posterUrls = getAnimaHDImageUrls(anime.poster);
  const coverUrls = getAnimaHDImageUrls(anime.cover);
  const trailerUrl = getAnimaHDTrailerUrl(anime.trailer);
  const youtubeId = trailerUrl ? extractYouTubeVideoId(trailerUrl) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900">
      {/* Hero Section with Cover Image */}
      <div className="relative h-96 md:h-[500px] overflow-hidden">
        <LazyImage
          src={coverUrls[0]}
          fallbackUrls={coverUrls.slice(1)}
          alt={anime.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-transparent"></div>
        
        {/* Back Button */}
        <button
          onClick={() => navigate('/hindi-anime')}
          className="absolute top-6 left-6 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full transition-colors backdrop-blur-sm"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {/* Content Section */}
      <div className="relative -mt-32 z-10 px-6 pb-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Poster */}
            <div className="flex-shrink-0">
              <div className="w-64 h-96 rounded-xl overflow-hidden shadow-2xl">
                <LazyImage
                  src={posterUrls[0]}
                  fallbackUrls={posterUrls.slice(1)}
                  alt={anime.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Details */}
            <div className="flex-1 text-white">
              <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                {anime.title}
              </h1>

              {/* Badges */}
              <div className="flex flex-wrap gap-3 mb-6">
                <StatusBadge anime={anime} />
                <LanguageBadge language={anime.language} />
                <span className="bg-yellow-500/20 text-yellow-400 px-3 py-1 rounded-full text-sm font-medium">
                  ⭐ {anime.rating}
                </span>
                <span className="bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-sm font-medium">
                  {anime.releaseYear}
                </span>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div>
                  <h3 className="text-lg font-semibold mb-2 text-purple-300">Episodes</h3>
                  <p className="text-gray-300">{anime.episodes}</p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2 text-purple-300">Duration</h3>
                  <p className="text-gray-300">{anime.duration}</p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2 text-purple-300">Status</h3>
                  <p className="text-gray-300">{anime.status}</p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2 text-purple-300">Season</h3>
                  <p className="text-gray-300">{anime.season || 'N/A'}</p>
                </div>
              </div>

              {/* Genres */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-3 text-purple-300">Genres</h3>
                <div className="flex flex-wrap gap-2">
                  {anime.genre.map((genre, index) => (
                    <span
                      key={index}
                      className="bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full text-sm"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              </div>

              {/* Categories */}
              {anime.categories.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-lg font-semibold mb-3 text-purple-300">Categories</h3>
                  <div className="flex flex-wrap gap-2">
                    {anime.categories.map((category, index) => (
                      <span
                        key={index}
                        className="bg-pink-500/20 text-pink-300 px-3 py-1 rounded-full text-sm"
                      >
                        {category}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Description */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-3 text-purple-300">Synopsis</h3>
                <p className="text-gray-300 leading-relaxed">
                  {anime.storyLine || anime.movieDescription}
                </p>
              </div>

              {/* Trailer */}
              {youtubeId && (
                <div className="mb-8">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-purple-300">Trailer</h3>
                    {!showTrailer ? (
                      <button
                        onClick={() => setShowTrailer(true)}
                        className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                        </svg>
                        Watch Trailer
                      </button>
                    ) : (
                      <button
                        onClick={() => setShowTrailer(false)}
                        className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        Close Trailer
                      </button>
                    )}
                  </div>
                  {showTrailer && (
                    <div className="aspect-video rounded-xl overflow-hidden">
                      <iframe
                        src={`https://www.youtube.com/embed/${youtubeId}`}
                        title={`${anime.title} Trailer`}
                        className="w-full h-full"
                        allowFullScreen
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Video Player Section */}
              {selectedEpisode && (
                <div className="mb-8">
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold text-purple-300">Now Playing</h3>
                  </div>
                  {selectedEpisode.videoUrl ? (
                    <div className="bg-black rounded-xl overflow-hidden">
                      <div className="aspect-video">
                        <iframe
                          src={selectedEpisode.videoUrl}
                          title={selectedEpisode.title}
                          className="w-full h-full"
                          allowFullScreen
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gray-800/50 rounded-xl p-8 text-center">
                      <div className="text-gray-400 text-lg mb-2">Video not available</div>
                      <p className="text-gray-500 text-sm">This episode doesn't have a video URL</p>
                    </div>
                  )}
                  <div className="mt-4 p-4 bg-gray-800/50 rounded-lg">
                    <h4 className="text-white font-medium mb-2">{selectedEpisode.title}</h4>
                    {selectedEpisode.duration && (
                      <p className="text-gray-400 text-sm">Duration: {selectedEpisode.duration}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Episodes Section */}
              {anime.folders && anime.folders.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-lg font-semibold mb-3 text-purple-300">Episodes</h3>
                  
                  {/* Folder Selection */}
                  {anime.folders.length > 1 && (
                    <div className="mb-4">
                      <div className="flex flex-wrap gap-2">
                        {anime.folders.map((folder) => (
                          <button
                            key={folder._id}
                            onClick={() => {
                              setSelectedFolderId(folder.folderId);
                              setSelectedEpisode(null); // Will be auto-selected by useEffect when new episodes load
                            }}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                              selectedFolderId === folder.folderId
                                ? 'bg-purple-600 text-white'
                                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                            }`}
                          >
                            {folder.buttonText}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Episode List */}
                  {selectedFolderId && (
                    <div className="space-y-3">
                      {episodesLoading && (
                        <div className="text-center py-8">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto mb-2"></div>
                          <p className="text-gray-400">Loading episodes...</p>
                        </div>
                      )}

                      {episodesError && (
                        <div className="text-center py-8">
                          <p className="text-red-400">Failed to load episodes</p>
                        </div>
                      )}

                      {episodes && episodes.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {episodes.map((episode, index) => (
                            <div
                              key={episode._id}
                              className={`bg-gray-800/50 rounded-lg p-4 hover:bg-gray-700/50 transition-colors cursor-pointer border-2 ${
                                selectedEpisode?._id === episode._id 
                                  ? 'border-purple-500 bg-purple-900/20' 
                                  : 'border-transparent'
                              }`}
                              onClick={() => {
                                if (episode.videoUrl) {
                                  setSelectedEpisode(episode);
                                } else {
                                  // Fallback to opening external link if no video URL
                                  window.open(episode.url, '_blank');
                                }
                              }}
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center text-white font-bold">
                                  {episode.episodeNumber || index + 1}
                                </div>
                                <div className="flex-1">
                                  <h4 className="text-white font-medium text-sm line-clamp-2">
                                    {episode.title}
                                  </h4>
                                  {episode.duration && (
                                    <p className="text-gray-400 text-xs mt-1">
                                      {episode.duration}
                                    </p>
                                  )}
                                  {episode.videoUrl && (
                                    <div className="flex items-center gap-1 mt-1">
                                      <svg className="w-3 h-3 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                                      </svg>
                                      <span className="text-green-400 text-xs">Video Available</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {episodes && episodes.length === 0 && !episodesLoading && (
                        <div className="text-center py-8">
                          <p className="text-gray-400">No episodes found</p>
                        </div>
                      )}
                    </div>
                  )}


                </div>
              )}


            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnimeDetail;