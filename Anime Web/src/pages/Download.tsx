import React, { useState, useEffect } from 'react';
import SEOHead from '../components/SEOHead';
import { generateWebsiteStructuredData, generateSoftwareApplicationStructuredData } from '../utils/structuredData';

interface APKInfo {
  version: string;
  size?: string;
  downloadUrl: string;
}

interface APIResponse {
  success: boolean;
  version: string;
  url: string;
}

const Download: React.FC = () => {
  const [apkInfo, setApkInfo] = useState<APKInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    const fetchAPKInfo = async () => {
      try {
        const response = await fetch('https://animehubinsider.com/latest.php');
        const data: APIResponse = await response.json();
        
        if (data.success) {
          const apkData = {
            version: data.version,
            downloadUrl: data.url,
            size: 'Unknown' // API doesn't provide size, so we'll use a default
          };
          console.log('APK Info loaded:', apkData);
          setApkInfo(apkData);
        }
      } catch (error) {
        console.error('Error fetching APK info:', error);
        // Provide fallback data if API fails
        setApkInfo({
          version: '1.0.0',
          downloadUrl: 'https://animehubinsider.com/download.php',
          size: 'Unknown'
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchAPKInfo();
  }, []);

  const handleDownload = () => {
    if (apkInfo?.downloadUrl) {
      setIsDownloading(true);
      window.open(apkInfo.downloadUrl, '_blank');
      setTimeout(() => setIsDownloading(false), 3000);
    }
  };



  const LoadingSpinner = () => (
    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
  );

  const DownloadIcon = () => (
    <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );



  // SEO data
  const pageTitle = "Download AnimeHub App - Free Anime Streaming Mobile App";
  const pageDescription = "Download the official AnimeHub mobile app for Android. Stream thousands of anime episodes and movies for free. Latest version with HD quality and offline viewing.";
  const pageKeywords = "anime app download, mobile anime streaming, android anime app, free anime app, watch anime mobile, anime hub app";
  
  // Structured data
  const websiteStructuredData = generateWebsiteStructuredData();
  const appStructuredData = generateSoftwareApplicationStructuredData();

  return (
    <>
      <SEOHead
        title={pageTitle}
        description={pageDescription}
        keywords={pageKeywords}
        canonical="/download"
        type="website"
        image="https://animehubinsider.com/og-download.jpg"
        structuredData={[websiteStructuredData, appStructuredData]}
      />
      
      <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 text-white text-center leading-relaxed">
      {/* Header */}
      <header className="px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 pb-8 sm:pb-10">
         <div className="animate-fade-in">
           <div className="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-full mb-6 sm:mb-8 mx-auto bg-gradient-to-br from-purple-500 to-pink-500 shadow-2xl border-4 border-white/20 hover:animate-pulse transition-all duration-300 flex items-center justify-center">
             <span className="text-2xl sm:text-3xl md:text-4xl font-bold text-white">AH</span>
           </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-4 sm:mb-6 bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent leading-tight">
            AnimeHubInsider
          </h1>
          <p className="text-lg sm:text-xl md:text-2xl opacity-90 max-w-3xl mx-auto mb-6 sm:mb-8 text-gray-100 px-2 leading-relaxed">
            Watch your favorite anime, movies, and shows in any language. Enjoy smooth streaming and get regular updates with new features!
          </p>

          <div className="flex justify-center items-center gap-1 sm:gap-2 my-6 sm:my-8">
            <span className="text-2xl sm:text-3xl text-yellow-400">★</span>
            <span className="text-2xl sm:text-3xl text-yellow-400">★</span>
            <span className="text-2xl sm:text-3xl text-yellow-400">★</span>
            <span className="text-2xl sm:text-3xl text-yellow-400">★</span>
            <span className="text-2xl sm:text-3xl text-yellow-400">☆</span>
            <span className="ml-2 sm:ml-3 text-lg sm:text-xl font-semibold">4.2/5 (1.2k Reviews)</span>
          </div>

          {/* Download Button */}
          <div className="mb-6 sm:mb-8 px-4">
            {isLoading ? (
              <div className="flex items-center justify-center">
                <LoadingSpinner />
                <span className="ml-3 text-base sm:text-lg">Loading app info...</span>
              </div>
            ) : (
              <button
                onClick={handleDownload}
                disabled={!apkInfo?.downloadUrl || isDownloading}
                className={`
                  flex items-center justify-center mx-auto px-6 sm:px-8 md:px-10 py-4 sm:py-5 rounded-full 
                  text-base sm:text-lg font-bold min-h-[56px] sm:min-h-[64px] w-full max-w-sm sm:max-w-md
                  transition-all duration-300 transform hover:scale-105 shadow-2xl
                  ${apkInfo?.downloadUrl 
                    ? 'bg-gradient-to-r from-green-400 to-blue-500 hover:from-green-500 hover:to-blue-600 text-white' 
                    : 'bg-gray-400 text-gray-200 cursor-not-allowed'
                  }
                  ${isDownloading ? 'animate-pulse' : ''}
                `}
                aria-label={`Download AnimeHub app version ${apkInfo?.version || 'latest'}`}
              >
                {isDownloading ? (
                  <>
                    <LoadingSpinner />
                    <span className="ml-3">Downloading...</span>
                  </>
                ) : (
                  <>
                    <DownloadIcon />
                    <span className="flex flex-col sm:flex-row sm:items-center">
                      <span>Download APK {apkInfo?.version ? `v${apkInfo.version}` : ''}</span>
                      {apkInfo?.size && <span className="text-xs sm:text-sm opacity-80 sm:ml-2">({apkInfo.size})</span>}
                    </span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Features Section */}
      <section className="mb-16 sm:mb-20">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-12 sm:mb-16 bg-gradient-to-r from-cyan-300 to-blue-300 bg-clip-text text-transparent px-4">
          Why Choose AnimeHub?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="group bg-white/10 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-center hover:bg-white/20 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 border border-white/20 shadow-2xl">
            <div className="text-5xl sm:text-6xl mb-4 sm:mb-6 group-hover:scale-110 transition-transform duration-300">🌍</div>
            <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 text-cyan-300">Multi-Language Support</h3>
            <p className="opacity-90 text-base sm:text-lg leading-relaxed">Watch anime and movies in any language with subtitles and dubbing options for global users.</p>
            <div className="mt-4 sm:mt-6 flex justify-center">
              <div className="w-12 h-1 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full"></div>
            </div>
          </div>
          <div className="group bg-white/10 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-center hover:bg-white/20 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 border border-white/20 shadow-2xl">
            <div className="text-5xl sm:text-6xl mb-4 sm:mb-6 group-hover:scale-110 transition-transform duration-300">🔄</div>
            <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 text-yellow-300">Regular Updates</h3>
            <p className="opacity-90 text-base sm:text-lg leading-relaxed">New anime, movies, and shows are added frequently along with exciting new features.</p>
            <div className="mt-4 sm:mt-6 flex justify-center">
              <div className="w-12 h-1 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full"></div>
            </div>
          </div>
          <div className="group bg-white/10 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-center hover:bg-white/20 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 border border-white/20 shadow-2xl md:col-span-1 md:mx-auto md:max-w-sm lg:max-w-none lg:mx-0">
            <div className="text-5xl sm:text-6xl mb-4 sm:mb-6 group-hover:scale-110 transition-transform duration-300">⚡</div>
            <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 text-green-300">High-Quality Streaming</h3>
            <p className="opacity-90 text-base sm:text-lg leading-relaxed">Enjoy smooth HD streaming with minimal buffering for the best viewing experience.</p>
            <div className="mt-4 sm:mt-6 flex justify-center">
              <div className="w-12 h-1 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Screenshots Section */}
      <section className="mb-16 sm:mb-20">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-12 sm:mb-16 bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent px-4">
          App Screenshots
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {[
            { title: "Home Screen", color: "from-blue-500 to-purple-600" },
            { title: "Video Player", color: "from-purple-500 to-pink-600" },
            { title: "Search Feature", color: "from-pink-500 to-red-600" },
            { title: "Library", color: "from-green-500 to-blue-600" }
          ].map((item, index) => (
            <div key={index} className="group">
              <div className={`w-full h-48 sm:h-56 lg:h-64 rounded-2xl sm:rounded-3xl shadow-2xl bg-gradient-to-br ${item.color} group-hover:scale-105 transition-transform duration-500 flex items-center justify-center`}>
                <div className="text-center">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white/20 rounded-full mx-auto mb-3 sm:mb-4 flex items-center justify-center">
                    <span className="text-xl sm:text-2xl">📱</span>
                  </div>
                  <span className="text-white font-semibold text-sm sm:text-base">{item.title}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="mb-16 sm:mb-20">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-12 sm:mb-16 bg-gradient-to-r from-green-300 to-teal-300 bg-clip-text text-transparent px-4">
          What Users Say
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:scale-105 shadow-2xl">
            <div className="flex mb-4 sm:mb-6 text-xl sm:text-2xl">
              <span className="text-yellow-400">★★★★★</span>
            </div>
            <p className="mb-4 sm:mb-6 italic text-base sm:text-lg leading-relaxed opacity-90">
              "AnimeHubInsider has everything I need! Anime, movies, and even shows in one place. Highly recommended!"
            </p>
            <div className="flex items-center">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-pink-400 to-purple-400 rounded-full flex items-center justify-center text-white font-bold mr-3 text-sm sm:text-base">
                S
              </div>
              <p className="font-bold text-cyan-300 text-sm sm:text-base">SakuraFan77</p>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:scale-105 shadow-2xl">
            <div className="flex mb-4 sm:mb-6 text-xl sm:text-2xl">
              <span className="text-yellow-400">★★★★★</span>
            </div>
            <p className="mb-4 sm:mb-6 italic text-base sm:text-lg leading-relaxed opacity-90">
              "Finally an app that updates frequently and keeps all my favorite anime organized."
            </p>
            <div className="flex items-center">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full flex items-center justify-center text-white font-bold mr-3 text-sm sm:text-base">
                O
              </div>
              <p className="font-bold text-yellow-300 text-sm sm:text-base">OtakuMaster21</p>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:scale-105 shadow-2xl">
            <div className="flex mb-4 sm:mb-6 text-xl sm:text-2xl">
              <span className="text-yellow-400">★★★★☆</span>
            </div>
            <p className="mb-4 sm:mb-6 italic text-base sm:text-lg leading-relaxed opacity-90">
              "Smooth streaming and high-quality videos. Download feature is also very convenient."
            </p>
            <div className="flex items-center">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full flex items-center justify-center text-white font-bold mr-3 text-sm sm:text-base">
                M
              </div>
              <p className="font-bold text-green-300 text-sm sm:text-base">MangaLover88</p>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:scale-105 shadow-2xl lg:col-span-1">
            <div className="flex mb-4 sm:mb-6 text-xl sm:text-2xl">
              <span className="text-yellow-400">★★★★★</span>
            </div>
            <p className="mb-4 sm:mb-6 italic text-base sm:text-lg leading-relaxed opacity-90">
              "Great app with multi-language support. I can watch anime in my native language easily."
            </p>
            <div className="flex items-center">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-indigo-400 to-purple-400 rounded-full flex items-center justify-center text-white font-bold mr-3 text-sm sm:text-base">
                A
              </div>
              <p className="font-bold text-purple-300 text-sm sm:text-base">AnimeViewer99</p>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:scale-105 shadow-2xl lg:col-span-2">
            <div className="flex mb-4 sm:mb-6 text-xl sm:text-2xl">
              <span className="text-yellow-400">★★★★★</span>
            </div>
            <p className="mb-4 sm:mb-6 italic text-base sm:text-lg leading-relaxed opacity-90">
              "I love the clean UI and regular updates with new content. Must-have for anime lovers!"
            </p>
            <div className="flex items-center">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-rose-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold mr-3 text-sm sm:text-base">
                O
              </div>
              <p className="font-bold text-pink-300 text-sm sm:text-base">OtakuQueen55</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-12 sm:py-16 border-t border-white/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6 sm:mb-8">
            <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 bg-gradient-to-r from-cyan-300 to-purple-300 bg-clip-text text-transparent">
              Join the AnimeHub Community
            </h3>
            <p className="text-base sm:text-lg opacity-90 mb-4 sm:mb-6">
              Connect with millions of anime fans worldwide
            </p>
            <div className="flex justify-center gap-4 sm:gap-6">
              <a 
                href="#" 
                className="w-10 h-10 sm:w-12 sm:h-12 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-all duration-300 transform hover:scale-110"
                aria-label="Follow us on Twitter"
              >
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                </svg>
              </a>
              <a 
                href="#" 
                className="w-10 h-10 sm:w-12 sm:h-12 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-all duration-300 transform hover:scale-110"
                aria-label="Join our Discord"
              >
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
                </svg>
              </a>
              <a 
                href="#" 
                className="w-10 h-10 sm:w-12 sm:h-12 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-all duration-300 transform hover:scale-110"
                aria-label="Follow us on Instagram"
              >
                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 6.62 5.367 11.987 11.988 11.987s11.987-5.367 11.987-11.987C24.004 5.367 18.637.001 12.017.001zM8.449 16.988c-1.297 0-2.448-.49-3.323-1.297C4.198 14.895 3.708 13.744 3.708 12.447s.49-2.448 1.297-3.323c.875-.807 2.026-1.297 3.323-1.297s2.448.49 3.323 1.297c.807.875 1.297 2.026 1.297 3.323s-.49 2.448-1.297 3.323c-.875.807-2.026 1.297-3.323 1.297zm7.83-9.608c-.384 0-.735-.147-.995-.406-.26-.26-.406-.611-.406-.995 0-.384.147-.735.406-.995.26-.26.611-.406.995-.406.384 0 .735.147.995.406.26.26.406.611.406.995 0 .384-.147.735-.406.995-.26.26-.611.406-.995.406z"/>
                </svg>
              </a>
            </div>
          </div>
          
          <div className="border-t border-white/10 pt-6 sm:pt-8">
            <p className="text-base sm:text-lg mb-3 sm:mb-4 opacity-90">&copy; 2025 AnimeHubInsider. All rights reserved.</p>
            <div className="flex flex-wrap justify-center gap-4 sm:gap-6 text-sm">
              <a href="#" className="text-gray-300 hover:text-white transition-colors duration-300 hover:underline py-1">Privacy Policy</a>
              <a href="#" className="text-gray-300 hover:text-white transition-colors duration-300 hover:underline py-1">Terms of Service</a>
              <a href="#" className="text-gray-300 hover:text-white transition-colors duration-300 hover:underline py-1">Support</a>
              <a href="#" className="text-gray-300 hover:text-white transition-colors duration-300 hover:underline py-1">Contact Us</a>
            </div>
          </div>
        </div>
      </footer>
      

      </div>
    </>
  );
};

export default Download;