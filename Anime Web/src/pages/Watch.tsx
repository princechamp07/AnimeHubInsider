import { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAnimeDetails } from '../hooks/useAnime';
import { getAnimeTitle, getAnimeImage } from '../services/anilistApi';
import { parseWatchSlug } from '../utils/slugUtils';
import SEOHead from '../components/SEOHead';
import { generateWebsiteStructuredData, generateVideoObjectStructuredData } from '../utils/structuredData';





const Watch = () => {
  const { slug } = useParams();
  const [selectedEpisode, setSelectedEpisode] = useState(1);
  const [episodeRange, setEpisodeRange] = useState({ start: 1, end: 99 });
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [selectedServer, setSelectedServer] = useState('hd1'); // HD1 as default
  const [language, setLanguage] = useState('sub'); // Default to sub
  
  // Simple loading state for the embedded player
  const [playerLoading, setPlayerLoading] = useState(true);
  
  // Extract anime ID and episode from slug (supports both new slug format and old ID format for backward compatibility)
  const { animeId, episode: slugEpisode } = parseWatchSlug(slug || '');
  
  // Use episode from slug if available, otherwise use selectedEpisode
  useEffect(() => {
    if (slugEpisode && slugEpisode !== selectedEpisode) {
      setSelectedEpisode(slugEpisode);
    }
  }, [slugEpisode, selectedEpisode]);
  
  // Generate slug for HD2 server (following 2anime.xyz format like "one-piece-episode-1")
  const generateSlug = (title: string) => {
    if (!title) return '';
    
    const slug = title
      .toLowerCase()
      .trim()
      // Remove common anime suffixes and patterns
      .replace(/\s*\(.*?\)\s*/g, '') // Remove anything in parentheses
      .replace(/\s*:.*$/g, '') // Remove subtitle after colon
      .replace(/\s*-.*$/g, '') // Remove subtitle after dash
      .replace(/season\s*\d+/gi, '') // Remove "Season X"
      .replace(/\s*tv\s*/gi, '') // Remove "TV"
      .replace(/\s*ova\s*/gi, '') // Remove "OVA"
      .replace(/\s*movie\s*/gi, '') // Remove "Movie"
      // Clean up the remaining text
      .replace(/[^\w\s]/g, '') // Remove all special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
      .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
      .trim();
    
    return slug;
  };



  // Generate the embedded HTML for ads and video player (adapted from WatchPlayer.tsx)
  const generateEmbeddedHTML = (videoUrl: string) => {
    return `
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>IMA SDK → Skippable Ad → Iframe</title>
  <meta name="viewport" content="width=device-width,initial-scale=1" />
   <style>
    :root {
      --bg: #0b0f19;
      --fg: #e7eaf0;
      --accent: #6ea8fe;
    }

    html,
    body {
      height: 100%;
      margin: 0;
      background: var(--bg);
      color: var(--fg);
      font-family: sans-serif;
    }

    .wrap {
      max-width: 920px;
      margin: 0 auto;
      padding: 16px;
    }

  .player {
  position: fixed;   /* stick to viewport */
  top: 0;
  left: 0;
  width: 100vw;      /* full width */
  height: 100vh;     /* full height */
  background: #000;
  border: none;      /* ensure no border */
  border-radius: 0;  /* remove rounded corners */
  overflow: hidden;
}


    video {
      position: absolute;
      top: 0;
      left: 0;
      z-index: 1;
    }

   iframe {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 2;
  border: none; /* remove any default border */
}


    #adContainer {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: none;
      z-index: 9;
      background: #000;
    }

    #overlayBtn,
    #skipBtn {
      position: absolute;
      inset: 0;
      display: none;
      align-items: center;
      justify-content: center;
    }

    #overlayBtn {
      background: rgba(0, 0, 0, .65);
    }

    #overlayBtn button {
      border: 0;
      padding: 0;
      width: 80px;
      height: 80px;
      border-radius: 50%;
      font-size: 32px;
      cursor: pointer;
      background: rgba(255, 255, 255, 0.9);
      color: #000;
      font-weight: bold;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s ease;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    }

    #overlayBtn button:hover {
      background: rgba(255, 255, 255, 1);
      transform: scale(1.1);
    }

    #skipBtn button {
      border: 0;
      padding: 10px 16px;
      border-radius: 10px;
      font-size: 15px;
      cursor: pointer;
      background: var(--accent);
      color: #041024;
      font-weight: bold;
    }

    #skipBtn {
      justify-content: flex-end;
      align-items: flex-start;
      padding: 10px;
    }

    .log {
      margin-top: 12px;
      font-family: monospace;
      font-size: 12px;
      opacity: .9;
      max-height: 120px;
      overflow: auto;
      background: #0f1424;
      padding: 10px;
      display: none;
      border-radius: 10px;
    }
  </style>
  <script src="https://imasdk.googleapis.com/js/sdkloader/ima3.js"></script>
</head>

<body>
  <div class="wrap">
    <div class="player" id="player"> <video id="contentElement" playsinline webkit-playsinline preload="metadata"
        poster="https://storage.googleapis.com/interactive-media-ads/media/poster.jpg"
        src="https://storage.googleapis.com/interactive-media-ads/media/android.mp4"> </video>
      <div id="adContainer"></div>
      <div id="overlayBtn"><button>▶</button></div>
      <div id="skipBtn"><button>Skip Ad</button></div>
      	<div class="log" id="log"></div>
    </div>
    
  </div>
  <script>
    
    const adTagUrls = [
      "https://vast.yomeno.xyz/vast?spot_id=1461562",
      "https://impracticalshoulder.com/dkm.FpzWdBGBNavDZQG/UN/Ke_m/9/u/ZQUElXkxP/TyYD2VMrjGAM0/McDkQQtWNPjvY/yLM/DEQywxNUS/ZbsaahWV1EpcdFD/0KxH"
    ];
    let currentAdUrlIndex = 0;

    const videoContent = document.getElementById('contentElement');
    const adContainer  = document.getElementById('adContainer');
    const overlayBtn   = document.getElementById('overlayBtn');
    const overlayBtnBtn= overlayBtn.querySelector('button');
    const skipBtn      = document.getElementById('skipBtn');
    const skipBtnBtn   = skipBtn.querySelector('button');
    const logEl        = document.getElementById('log');
    const player       = document.getElementById('player');

    let adDisplayContainer, adsLoader, adsManager;
    let adRequested = false, adStarted = false, autoStartTried = false;
    let adStartTimeout, skipTimeout;

 function log(m) {
  const t = new Date().toLocaleTimeString();
  logEl.innerHTML = \`[\${t}] \${m}<br>\` + logEl.innerHTML;
  console.debug(m);
}


    function getSlotSize() {
      const rect = player.getBoundingClientRect();
      let w = Math.round(rect.width) || 640;
      let h = Math.round(rect.height) || 360;
      return { w, h };
    }

    function createIMA() {
      adDisplayContainer = new google.ima.AdDisplayContainer(adContainer, videoContent);
      adsLoader = new google.ima.AdsLoader(adDisplayContainer);

      videoContent.addEventListener('ended', () => {
        try { adsLoader && adsLoader.contentComplete(); } catch (_) {}
      });

      adsLoader.addEventListener(
        google.ima.AdsManagerLoadedEvent.Type.ADS_MANAGER_LOADED,
        onAdsManagerLoaded, false);
      adsLoader.addEventListener(
        google.ima.AdErrorEvent.Type.AD_ERROR,
        onAdError, false);
    }

    function requestAds() {
      if (adRequested) return;
      adRequested = true;

      try { adDisplayContainer.initialize(); } catch (e) {}

      const { w, h } = getSlotSize();
      const req = new google.ima.AdsRequest();
      req.adTagUrl = adTagUrls[currentAdUrlIndex];
      req.linearAdSlotWidth = w;
      req.linearAdSlotHeight = h;
      req.nonLinearAdSlotWidth = w;
      req.nonLinearAdSlotHeight = Math.max(100, Math.floor(h * 0.25));
      req.setAdWillAutoPlay(true);
      req.setAdWillPlayMuted(false);
      
      log(\`Trying VAST URL \${currentAdUrlIndex + 1}: \${adTagUrls[currentAdUrlIndex]}\`);
      adsLoader.requestAds(req);

      clearTimeout(adStartTimeout);
      adStartTimeout = setTimeout(() => {
        if (!adStarted) {
          log('Ad did not start in time → showing iframe');
          replaceWithIframe();
        }
      }, 7000);
    }

    function onAdsManagerLoaded(e) {
      adsManager = e.getAdsManager(videoContent);

      adsManager.addEventListener(google.ima.AdEvent.Type.LOADED, () => {
        log("Ad LOADED");
      });
      adsManager.addEventListener(google.ima.AdEvent.Type.STARTED, () => {
        adStarted = true;
        adContainer.style.display = 'block';
        log('Ad STARTED');

        // show skip button after 5s
        skipTimeout = setTimeout(() => {
          skipBtn.style.display = 'flex';
        }, 5000);
      });
      adsManager.addEventListener(google.ima.AdEvent.Type.ALL_ADS_COMPLETED, () => {
        log('ALL_ADS_COMPLETED');
        cleanupAd();
        replaceWithIframe();
      });
      adsManager.addEventListener(google.ima.AdEvent.Type.CONTENT_RESUME_REQUESTED, () => {
        cleanupAd();
        replaceWithIframe();
      });

      adsManager.addEventListener(google.ima.AdErrorEvent.Type.AD_ERROR, onAdError);

      try {
        const { w, h } = getSlotSize();
        adsManager.init(w, h, google.ima.ViewMode.NORMAL);
        adsManager.start();
      } catch (err) {
        log('AdsManager.start() error → iframe: ' + err.message);
        replaceWithIframe();
      }
    }

    function onAdError(adErrorEvent) {
      const err = adErrorEvent.getError ? adErrorEvent.getError() : adErrorEvent;
      log('Ad Error: ' + (err && err.message ? err.message : String(err)));
      
      // Try next VAST URL if available
      if (currentAdUrlIndex < adTagUrls.length - 1) {
        currentAdUrlIndex++;
        log(\`Trying fallback VAST URL \${currentAdUrlIndex + 1}\`);
        
        try { adsManager && adsManager.destroy(); } catch (_) {}
        cleanupAd();
        
        // Reset ad request state and try again
        adRequested = false;
        adStarted = false;
        
        // Create new IMA components for fresh start
        createIMA();
        requestAds();
        return;
      }
      
      // All VAST URLs failed, show iframe
      log('All VAST URLs failed → showing iframe');
      try { adsManager && adsManager.destroy(); } catch (_) {}
      cleanupAd();
      replaceWithIframe();
    }

    // 🔑 Replace video with iframe
    function replaceWithIframe() {
      clearTimeout(adStartTimeout); clearTimeout(skipTimeout);
      cleanupAd();

      if (videoContent) videoContent.remove();

      if (!document.getElementById("mainIframe")) {
        const iframe = document.createElement("iframe");
        iframe.id = "mainIframe";
        iframe.allow = "autoplay; fullscreen";
        iframe.allowFullscreen = true;
        iframe.style.width = "100%";
        iframe.style.height = "100%";
        iframe.style.position = "absolute";
        iframe.style.top = "0";
        iframe.style.left = "0";
        iframe.style.zIndex = "2";
        iframe.style.border = "none";

        // ✅ load iframe source now
        iframe.src = "${videoUrl}";

        player.appendChild(iframe);
      }
    }

    function cleanupAd() {
      adContainer.style.display = 'none';
      skipBtn.style.display = 'none';
    }

    function tryAutoStart() {
      if (autoStartTried) return;
      autoStartTried = true;
      videoContent.muted = false;
      videoContent.play().then(() => {
        videoContent.pause();
        requestAds();
      }).catch(() => {
        overlayBtn.style.display = 'flex';
      });
    }

    function userGestureStart() {
      overlayBtn.style.display = 'none';
      adRequested = false;
      try { adDisplayContainer && adDisplayContainer.initialize(); } catch (_) {}
      requestAds();
    }

    // Skip button action
    skipBtnBtn.addEventListener('click', () => {
      log("Ad skipped by user");
      try { adsManager && adsManager.destroy(); } catch (_) {}
      replaceWithIframe();
    });

    window.addEventListener('resize', () => {
      if (!adsManager) return;
      const { w, h } = getSlotSize();
      adsManager.resize(w, h, google.ima.ViewMode.NORMAL);
    });

    window.addEventListener('DOMContentLoaded', () => {
      createIMA();
      ['click','touchend','pointerup','keydown'].forEach(evt => {
        document.addEventListener(evt, function once() {
          document.removeEventListener(evt, once, { capture:false });
          if (!adStarted && !adRequested) userGestureStart();
        }, { passive:true, once:true });
      });
      overlayBtnBtn.addEventListener('click', userGestureStart);
      requestAnimationFrame(() => requestAnimationFrame(tryAutoStart));
    });
  </script>
</body>
</html>
    `;
  };

  // Reset loading state when episode, server, or language changes
  useEffect(() => {
    setPlayerLoading(true);
    // Small delay to ensure iframe loads properly
    const timer = setTimeout(() => setPlayerLoading(false), 1000);
    return () => clearTimeout(timer);
  }, [animeId, selectedEpisode, selectedServer, language]);

  const { data: animeResponse, loading, error } = useAnimeDetails(animeId);
  
  // Extract anime data from response
  const anime = animeResponse?.Media;

  // Calculate total episodes using nextAiringEpisode - 1 or fallback to anime.episodes
  const totalEpisodes = useMemo(() => {
    if (!anime) return 12;
    
    // Use nextAiringEpisode - 1 for currently airing anime
    if (anime.nextAiringEpisode && anime.nextAiringEpisode.episode > 1) {
      return anime.nextAiringEpisode.episode - 1;
    }
    
    // Fallback to anime.episodes or default to 12
    return anime.episodes || 12;
  }, [anime]);

  // Generate episode data based on total episodes
  const episodes = useMemo(() => {
    if (!anime) return [];

    const episodeCount = totalEpisodes;
    const animeTitle = getAnimeTitle(anime);
    
    return Array.from({ length: episodeCount }, (_, i) => {
      const episodeNumber = i + 1;
      return {
        id: episodeNumber,
        number: episodeNumber,
        title: `${animeTitle} - Episode ${episodeNumber}`,
        description: `Episode ${episodeNumber} of ${animeTitle}. Continue the journey with our protagonists as the story unfolds with new challenges and revelations.`,
        duration: anime.duration || 24,
        airDate: anime.startDate?.year ? `${anime.startDate.year}-${String(anime.startDate.month || 1).padStart(2, '0')}-${String((anime.startDate.day || 1) + i).padStart(2, '0')}` : undefined,
        thumbnail: getAnimeImage(anime)
      };
    });
  }, [anime, totalEpisodes]);

  // Calculate available episode ranges (99 episodes per range)
  const episodeRanges = useMemo(() => {
    const ranges = [];
    const rangeSize = 99;
    
    for (let i = 1; i <= totalEpisodes; i += rangeSize) {
      const start = i;
      const end = Math.min(i + rangeSize - 1, totalEpisodes);
      ranges.push({ start, end, label: `Episodes ${start}-${end}` });
    }
    
    return ranges;
  }, [totalEpisodes]);

  // Get episodes for current range
  const visibleEpisodes = useMemo(() => {
    return episodes.slice(episodeRange.start - 1, episodeRange.end);
  }, [episodes, episodeRange]);

  // Handle range change
  const handleRangeChange = (rangeLabel: string) => {
    const selectedRange = episodeRanges.find(range => range.label === rangeLabel);
    if (selectedRange) {
      setEpisodeRange({ start: selectedRange.start, end: selectedRange.end });
    }
  };

  // Update countdown timer every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Set initial episode to latest and corresponding range when data is available
  useEffect(() => {
    if (episodeRanges.length > 0 && totalEpisodes > 0) {
      // Set to latest episode
      const latestEpisode = totalEpisodes;
      setSelectedEpisode(latestEpisode);
      
      // Find the range that contains the latest episode
      const rangeForLatestEpisode = episodeRanges.find(
        range => latestEpisode >= range.start && latestEpisode <= range.end
      );
      
      if (rangeForLatestEpisode) {
        setEpisodeRange({ 
          start: rangeForLatestEpisode.start, 
          end: rangeForLatestEpisode.end 
        });
      }
    }
  }, [episodeRanges, totalEpisodes]); // Depend on both episodeRanges and totalEpisodes

  // Calculate next episode countdown (reactive to currentTime)
  const getNextEpisodeCountdown = useMemo(() => {
    if (anime?.nextAiringEpisode) {
      // Calculate remaining time from current time
      const airingTime = anime.nextAiringEpisode.airingAt * 1000; // Convert to milliseconds
      const now = currentTime;
      const timeUntilAiring = Math.max(0, Math.floor((airingTime - now) / 1000)); // Convert to seconds
      
      if (timeUntilAiring <= 0) {
        return "Episode has aired!";
      }
      
      const days = Math.floor(timeUntilAiring / (24 * 60 * 60));
      const hours = Math.floor((timeUntilAiring % (24 * 60 * 60)) / (60 * 60));
      const minutes = Math.floor((timeUntilAiring % (60 * 60)) / 60);
      const seconds = timeUntilAiring % 60;
      
      return `${days}d ${hours}h ${minutes}m ${seconds}s`;
    }
    return "No upcoming episode"; // Default when no next episode data
  }, [anime?.nextAiringEpisode, currentTime]);

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-xl">Loading anime...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error || !anime) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-red-400 mb-4">
            {error || 'Anime not found'}
          </p>
          <Link 
            to="/"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg"
          >
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  // SEO data
  const animeTitle = getAnimeTitle(anime);
  const pageTitle = `Watch ${animeTitle} Episode ${selectedEpisode} - Free Anime Streaming`;
  const pageDescription = `Watch ${animeTitle} Episode ${selectedEpisode} online for free. Stream high-quality anime episodes with multiple servers and subtitles.`;
  const pageKeywords = `watch ${animeTitle}, ${animeTitle} episode ${selectedEpisode}, anime streaming, free anime, watch anime online, ${animeTitle} online`;
  
  // Structured data
  const websiteStructuredData = generateWebsiteStructuredData();
  const videoStructuredData = generateVideoObjectStructuredData({
    title: `${animeTitle} - Episode ${selectedEpisode}`,
    description: anime.description || pageDescription,
    thumbnailUrl: getAnimeImage(anime),
    uploadDate: anime.startDate ? new Date(anime.startDate.year || 2020, (anime.startDate.month || 1) - 1, anime.startDate.day || 1).toISOString() : new Date().toISOString(),
    duration: 'PT24M', // Typical anime episode duration
    embedUrl: window.location.href
  });

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <SEOHead
        title={pageTitle}
        description={pageDescription}
        keywords={pageKeywords}
        canonical={`/watch/${slug}`}
        type="video.tv_show"
        structuredData={[websiteStructuredData, videoStructuredData]}
      />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Next Episode Countdown */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6">
          <h2 className="text-lg font-semibold text-white mb-2">Next Episode Countdown</h2>
          <div className="text-gray-300">
            Ep {anime?.nextAiringEpisode?.episode || (totalEpisodes + 1)}: {getNextEpisodeCountdown}
          </div>
        </div>
        {/* Watch Episode Header */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6">
          <h1 className="text-2xl font-bold text-white">Watch Episode {selectedEpisode}</h1>
        </div>

        {/* Server and Language Selection */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-6">
            {/* Server Selection */}
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white mb-3">Select Server</h3>
              <div className="flex gap-3">
                <button
                  onClick={() => setSelectedServer('hd1')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                    selectedServer === 'hd1'
                      ? 'bg-blue-600 hover:bg-blue-700 text-white border-2 border-blue-400'
                      : 'bg-gray-700 hover:bg-gray-600 text-white border-2 border-transparent'
                  }`}
                >
                  HD1
                </button>
                <button
                  onClick={() => setSelectedServer('hd2')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                    selectedServer === 'hd2'
                      ? 'bg-blue-600 hover:bg-blue-700 text-white border-2 border-blue-400'
                      : 'bg-gray-700 hover:bg-gray-600 text-white border-2 border-transparent'
                  }`}
                >
                  HD2
                </button>
              </div>
            </div>
            
            {/* Language Selection */}
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white mb-3">Language</h3>
              <div className="flex gap-3">
                <button
                  onClick={() => setLanguage('sub')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                    language === 'sub'
                      ? 'bg-green-600 hover:bg-green-700 text-white border-2 border-green-400'
                      : 'bg-gray-700 hover:bg-gray-600 text-white border-2 border-transparent'
                  }`}
                >
                  SUB
                </button>
                <button
                  onClick={() => setLanguage('dub')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                    language === 'dub'
                      ? 'bg-green-600 hover:bg-green-700 text-white border-2 border-green-400'
                      : 'bg-gray-700 hover:bg-gray-600 text-white border-2 border-transparent'
                  }`}
                >
                  DUB
                </button>
              </div>
            </div>
          </div>
        </div>



        {/* Embedded Player with Ads and Video */}
        <div className="bg-black rounded-lg overflow-hidden shadow-2xl mb-6">
          <div className="aspect-video">
            {playerLoading ? (
              <div className="flex items-center justify-center bg-gray-900 h-full">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                  <p className="text-white">Loading player...</p>
                </div>
              </div>
            ) : (
              <iframe
                srcDoc={generateEmbeddedHTML(
                  selectedServer === 'hd1' 
                    ? `https://vidsrc.cc/v2/embed/anime/ani${animeId}/${selectedEpisode}/${language}?autoPlay=true&autoSkipIntro=true`
                    : `https://2anime.xyz/embed/${generateSlug(getAnimeTitle(anime) || '')}-episode-${selectedEpisode}`
                )}
                className="w-full h-full"
                allowFullScreen
                allow="autoplay; fullscreen"
                frameBorder="0"
                title={`Episode ${selectedEpisode} - ${getAnimeTitle(anime)}`}
              />
            )}
          </div>
        </div>

        {/* Episode Navigation */}
        <div className="flex items-center justify-between mb-6">
          <button 
            onClick={() => selectedEpisode > 1 && setSelectedEpisode(selectedEpisode - 1)}
            disabled={selectedEpisode <= 1}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              selectedEpisode <= 1 
                ? 'bg-gray-600 text-gray-400 cursor-not-allowed' 
                : 'bg-gray-700 hover:bg-gray-600 text-white'
            }`}
          >
            Previous
          </button>
          <div className="text-center">
            <div className="text-white font-medium">Episode {selectedEpisode} of {totalEpisodes}</div>
          </div>
          <button 
            onClick={() => selectedEpisode < totalEpisodes && setSelectedEpisode(selectedEpisode + 1)}
            disabled={selectedEpisode >= totalEpisodes}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              selectedEpisode >= totalEpisodes 
                ? 'bg-gray-600 text-gray-400 cursor-not-allowed' 
                : 'bg-gray-700 hover:bg-gray-600 text-white'
            }`}
          >
            Next
          </button>
        </div>

        {/* Episodes Section */}
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Episodes</h2>
            <select 
               value={`Episodes ${episodeRange.start}-${episodeRange.end}`}
               onChange={(e) => handleRangeChange(e.target.value)}
               className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600 focus:outline-none focus:border-blue-500"
             >
              {episodeRanges.map((range) => (
                <option key={range.label} value={range.label}>
                  {range.label}
                </option>
              ))}
            </select>
          </div>

          {/* Episodes Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-3">
            {visibleEpisodes.map((episode) => (
              <button
                key={episode.id}
                onClick={() => setSelectedEpisode(episode.number)}
                className={`p-3 rounded-lg text-center transition-all duration-200 transform ${
                  selectedEpisode === episode.number 
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-2 border-blue-400 shadow-lg shadow-blue-500/50 scale-105' 
                    : 'bg-gray-700 hover:bg-gray-600 text-white border-2 border-transparent hover:border-gray-500'
                }`}
              >
                <div className={`text-sm font-medium ${
                  selectedEpisode === episode.number ? 'text-white font-bold' : ''
                }`}>
                  Ep {episode.number}
                </div>
                {selectedEpisode === episode.number && (
                  <div className="text-xs text-blue-200 mt-1">● Playing</div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Watch;