import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useMovieDetails } from '../hooks/useDetailedContent';

const MovieWatch = () => {
  const { id } = useParams();
  const [playerLoading, setPlayerLoading] = useState(true);
  const [selectedServer, setSelectedServer] = useState<'vidsrc_pk' | 'tmdb' | 'vidsrc_v2' | 'vidsrc_v3'>('vidsrc_pk');

  // Get movie details
  const { details: movie, loading, error } = useMovieDetails(parseInt(id || '0'));

  // Generate the embedded HTML for ads and video player (adapted from anime Watch.tsx)
  const generateEmbeddedHTML = (videoUrl: string) => {
    return `
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>IMA SDK → Skippable Ad → Movie Player</title>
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

    /* Popup Blocker Styles */
    .popup-overlay {
      position: fixed !important;
      top: 0 !important;
      left: 0 !important;
      width: 100vw !important;
      height: 100vh !important;
      background: rgba(0, 0, 0, 0.8) !important;
      z-index: 999999 !important;
      display: none !important;
      align-items: center !important;
      justify-content: center !important;
    }

    .popup-blocker-message {
      background: #1a1a1a !important;
      color: white !important;
      padding: 20px !important;
      border-radius: 10px !important;
      text-align: center !important;
      max-width: 400px !important;
      margin: 20px !important;
    }

    /* Hide common popup ad elements */
    div[style*="position: fixed"][style*="z-index"],
    div[style*="position: absolute"][style*="z-index: 999"],
    div[style*="position: absolute"][style*="z-index: 9999"],
    div[style*="position: fixed"][style*="z-index: 999"],
    div[style*="position: fixed"][style*="z-index: 9999"],
    .popup-ad,
    .overlay-ad,
    .floating-ad,
    [id*="popup"],
    [class*="popup"],
    [id*="overlay"],
    [class*="overlay"]:not(#overlayBtn) {
      display: none !important;
      visibility: hidden !important;
      opacity: 0 !important;
      pointer-events: none !important;
    }

    /* Prevent iframe from being covered */
    iframe {
      position: relative !important;
      z-index: 10 !important;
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

    // Popup Blocker Functions
    function blockPopups() {
      // Block window.open
      const originalOpen = window.open;
      window.open = function() {
        log('Popup blocked: window.open');
        return null;
      };

      // Block common popup methods
      window.alert = function() { return false; };
      window.confirm = function() { return false; };
      window.prompt = function() { return null; };

      // Monitor for new elements that might be popups
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === 1) { // Element node
              const element = node;
              
              // Check for popup-like elements
              const style = window.getComputedStyle(element);
              const isPopupLike = (
                (style.position === 'fixed' || style.position === 'absolute') &&
                (parseInt(style.zIndex) > 100) &&
                (element.offsetWidth > 200 || element.offsetHeight > 200)
              );

              // Check for common popup classes/ids
              const hasPopupIdentifiers = (
                element.className && (
                  element.className.includes('popup') ||
                  element.className.includes('overlay') ||
                  element.className.includes('modal') ||
                  element.className.includes('ad')
                )
              ) || (
                element.id && (
                  element.id.includes('popup') ||
                  element.id.includes('overlay') ||
                  element.id.includes('modal') ||
                  element.id.includes('ad')
                )
              );

              if ((isPopupLike || hasPopupIdentifiers) && !element.closest('.player')) {
                log('Popup element blocked: ' + (element.className || element.id || 'unknown'));
                element.style.display = 'none';
                element.style.visibility = 'hidden';
                element.style.opacity = '0';
                element.style.pointerEvents = 'none';
              }
            }
          });
        });
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true
      });

      // Block focus stealing
      let lastFocusTime = Date.now();
      document.addEventListener('focus', (e) => {
        if (Date.now() - lastFocusTime < 100) return;
        lastFocusTime = Date.now();
        
        if (e.target && e.target !== document.body && !e.target.closest('.player')) {
          const style = window.getComputedStyle(e.target);
          if (style.position === 'fixed' && parseInt(style.zIndex) > 100) {
            log('Focus stealing blocked');
            e.target.blur();
            return false;
          }
        }
      }, true);
    }

    window.addEventListener('DOMContentLoaded', () => {
      createIMA();
      blockPopups(); // Initialize popup blocking
      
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

  // Reset loading state when movie changes
  useEffect(() => {
    setPlayerLoading(true);
    // Small delay to ensure iframe loads properly
    const timer = setTimeout(() => setPlayerLoading(false), 1000);
    return () => clearTimeout(timer);
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white">Loading movie...</p>
        </div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Movie Not Found</h1>
          <p className="text-gray-400 mb-6">The movie you're looking for doesn't exist or has been removed.</p>
          <Link 
            to="/" 
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors"
          >
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  // Generate movie URL based on selected server
  const getMovieUrl = () => {
    if (selectedServer === 'vidsrc_pk') {
      // VidSrc.pk - prefer IMDB ID if available, fallback to TMDB ID
      if (movie?.imdb_id) {
        return `https://embed.vidsrc.pk/movie/${movie.imdb_id}`;
      }
      return `https://embed.vidsrc.pk/movie/${id}`;
    } else if (selectedServer === 'vidsrc_v2') {
      // VidSrc v2 - prefer IMDB ID if available, fallback to TMDB ID
      if (movie?.imdb_id) {
        return `https://vidsrc.cc/v2/embed/movie/${movie.imdb_id}`;
      }
      return `https://vidsrc.cc/v2/embed/movie/${id}`;
    } else if (selectedServer === 'vidsrc_v3') {
      // VidSrc v3 - prefer IMDB ID if available, fallback to TMDB ID
      if (movie?.imdb_id) {
        return `https://vidsrc.cc/v3/embed/movie/${movie.imdb_id}?autoPlay=false`;
      }
      return `https://vidsrc.cc/v3/embed/movie/${id}?autoPlay=false`;
    }
    // TMDB with uembed
    return `https://uembed.xyz/?id=${id}`;
  };

  const movieUrl = getMovieUrl();

  return (
    <div className="fixed inset-0 bg-black">
      {/* Navigation Controls Overlay */}
      <div className="absolute top-0 left-0 right-0 z-50">
        <div className="p-2 sm:p-4">
          {/* Top Row: Back Button and Title */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mb-3 sm:mb-4">
            <Link 
              to={`/movie/${id}`}
              className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-white px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg transition-colors text-xs sm:text-sm w-fit"
            >
              <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span className="hidden sm:inline">Back</span>
              <span className="sm:hidden">←</span>
            </Link>
            <div className="text-white min-w-0 flex-1">
              <h1 className="text-sm sm:text-lg font-bold truncate">{movie.title}</h1>
              <div className="text-xs sm:text-sm text-gray-300 flex flex-wrap items-center gap-1 sm:gap-3">
                <span className="flex items-center gap-1">
                  <span className="text-yellow-400">★</span>
                  {movie.vote_average?.toFixed(1)}/10
                </span>
                <span className="hidden sm:inline">{movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A'}</span>
                <span className="hidden sm:inline">{movie.runtime ? `${movie.runtime} min` : 'Runtime N/A'}</span>
              </div>
            </div>
          </div>

          {/* Server Selection Row */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-3">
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
        </div>
      </div>

      {/* Full-screen Player */}
      <div className="w-full h-full">
        {playerLoading ? (
          <div className="flex items-center justify-center bg-gray-900 h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
              <p className="text-white">Loading player...</p>
            </div>
          </div>
        ) : (
          <iframe
            srcDoc={generateEmbeddedHTML(movieUrl)}
            className="w-full h-full border-none"
            allowFullScreen
            allow="autoplay; fullscreen"
            frameBorder="0"
            title={`${movie.title} - Movie Player`}
          />
        )}
      </div>
    </div>
  );
};

export default MovieWatch;