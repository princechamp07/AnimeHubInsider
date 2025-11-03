import SEOHead from '../components/SEOHead';
import HeroSection from '../components/HeroSection';
import ContentSection from '../components/ContentSection';
import AnimeMoviesSection from '../components/AnimeMoviesSection';
import EnglishDubsSection from '../components/EnglishDubsSection';
import { Link } from 'react-router-dom';
import { useTrendingAnime, usePopularAnime } from '../hooks/useAnime';
import { getAnimeTitle, getAnimeImage, type Anime } from '../services/anilistApi';
import { useMovieContent, useTVContent, useSpecializedContent } from '../hooks/useContent';
import { generateWebsiteStructuredData, generateOrganizationStructuredData } from '../utils/structuredData';

const Home = () => {
  // Fetch real anime data from AniList API
  const { data: trendingAnimeData, loading: trendingLoading, error: trendingError } = useTrendingAnime();
  const { data: popularAnimeData, loading: popularLoading, error: popularError } = usePopularAnime();

  // Fetch movie and TV content
  const { content: trendingMovies, loading: trendingMoviesLoading, error: trendingMoviesError } = useMovieContent('trending');
  const { content: popularMovies, loading: popularMoviesLoading, error: popularMoviesError } = useMovieContent('popular');
  const { content: latestMovies, loading: latestMoviesLoading, error: latestMoviesError } = useMovieContent('latest');
  const { content: latestTVShows, loading: latestTVLoading, error: latestTVError } = useTVContent('latest');
  const { content: popularTVShows, loading: popularTVLoading, error: popularTVError } = useTVContent('popular');
  
  // Removed Netflix and Prime Video sections as they show no content available
  
  // Fetch specialized content
  const { content: koreanDramas, loading: koreanDramasLoading, error: koreanDramasError } = useSpecializedContent('korean_dramas');
  const { content: animeContent, loading: animeContentLoading, error: animeContentError } = useSpecializedContent('anime');

  // Extract anime arrays from API response
  const trendingAnime = trendingAnimeData?.Page?.media || [];
  const popularAnime = popularAnimeData?.Page?.media || [];

  // Transform AniList anime data to work with ContentSection
  const transformAnimeToTVShow = (animeList: Anime[]) => {
    return animeList.map((anime: Anime) => ({
      id: anime.id,
      name: anime.title?.english || anime.title?.romaji || anime.title?.native || 'Unknown Title',
      title: anime.title?.english || anime.title?.romaji || anime.title?.native || 'Unknown Title',
      poster_path: anime.coverImage?.large || anime.coverImage?.medium || '',
      backdrop_path: anime.bannerImage || anime.coverImage?.large || '',
      overview: anime.description || '',
      vote_average: anime.averageScore ? anime.averageScore / 10 : 0,
      first_air_date: anime.startDate ? `${anime.startDate.year || ''}-${String(anime.startDate.month || 1).padStart(2, '0')}-${String(anime.startDate.day || 1).padStart(2, '0')}` : '',
      genre_ids: [],
      genres: anime.genres?.map((genre: string) => ({ id: 0, name: genre })) || [],
      popularity: anime.popularity || 0,
      vote_count: 0,
      origin_country: ['JP'],
      original_language: 'ja',
      original_name: anime.title?.native || anime.title?.romaji || '',
      adult: anime.isAdult || false
    }));
  };

  // Transform trending anime for ContentSection
  const transformedTrendingAnime = transformAnimeToTVShow(trendingAnime.slice(0, 20));

  // Function to select daily featured anime based on current date
  const getDailyFeaturedAnime = () => {
    // Combine trending and popular anime for more variety
    const allAnime = [...trendingAnime, ...popularAnime];
    
    if (allAnime.length === 0) return null;

    try {
      // Get current date as a seed for consistent daily selection
      const today = new Date();
      const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
      
      // Use day of year as seed to select anime consistently for the entire day
      const selectedIndex = dayOfYear % allAnime.length;
      
      // Ensure we have a valid anime with required properties
      const selectedAnime = allAnime[selectedIndex];
      if (selectedAnime && selectedAnime.id && (selectedAnime.bannerImage || selectedAnime.coverImage)) {
        return selectedAnime;
      }
      
      // Fallback to first available anime with required properties
      return allAnime.find(anime => anime && anime.id && (anime.bannerImage || anime.coverImage)) || allAnime[0];
    } catch (error) {
      console.warn('Error selecting daily featured anime:', error);
      // Return first available anime as fallback
      return allAnime[0] || null;
    }
  };

  const dailyFeaturedAnime = getDailyFeaturedAnime();

  // Create featured collections from real anime data
  const createFeaturedCollections = () => {
    if (!trendingAnime || !popularAnime) return [];

    const allAnime = [...trendingAnime, ...popularAnime];
    const genreMap = new Map<string, Array<{id: number, title: string, image: string}>>();
    const usedAnimeIds = new Set<number>(); // Track used anime to prevent duplicates

    // Group anime by genres, ensuring each anime is only used once
    allAnime.forEach((anime: Anime) => {
      if (anime.genres && anime.genres.length > 0 && !usedAnimeIds.has(anime.id)) {
        // Find the best genre for this anime (prioritize popular genres)
        const priorityGenres = ['Action', 'Drama', 'Fantasy', 'Romance', 'Comedy', 'Adventure'];
        let selectedGenre = null;
        
        // First, try to find a priority genre that needs more anime
        for (const genre of priorityGenres) {
          if (anime.genres.includes(genre)) {
            const genreItems = genreMap.get(genre) || [];
            if (genreItems.length < 3) {
              selectedGenre = genre;
              break;
            }
          }
        }
        
        // If no priority genre needs this anime, use the first available genre
        if (!selectedGenre) {
          for (const genre of anime.genres) {
            const genreItems = genreMap.get(genre) || [];
            if (genreItems.length < 3) {
              selectedGenre = genre;
              break;
            }
          }
        }
        
        // Add anime to the selected genre
        if (selectedGenre) {
          if (!genreMap.has(selectedGenre)) {
            genreMap.set(selectedGenre, []);
          }
          const genreItems = genreMap.get(selectedGenre);
          if (genreItems && genreItems.length < 3) {
            genreItems.push({
              id: anime.id,
              title: getAnimeTitle(anime),
              image: getAnimeImage(anime)
            });
            usedAnimeIds.add(anime.id); // Mark this anime as used
          }
        }
      }
    });

    // Convert to collections array, prioritizing popular genres
    const priorityGenres = ['Action', 'Drama', 'Fantasy', 'Romance', 'Comedy', 'Adventure'];
    const collections = [];

    priorityGenres.forEach(genre => {
      const items = genreMap.get(genre);
      if (items && items.length >= 3) {
        collections.push({
          title: genre,
          items: items.slice(0, 3)
        });
      }
    });

    // Add other genres if we don't have enough collections
    if (collections.length < 3) {
      for (const [genre, items] of genreMap) {
        if (!priorityGenres.includes(genre) && items && items.length >= 3 && collections.length < 3) {
          collections.push({
            title: genre,
            items: items.slice(0, 3)
          });
        }
      }
    }

    return collections.slice(0, 3);
  };

  const featuredCollections = createFeaturedCollections();

  // Generate comprehensive structured data
  const websiteStructuredData = generateWebsiteStructuredData();
  const organizationStructuredData = generateOrganizationStructuredData();
  
  // Combine structured data
  const combinedStructuredData = [websiteStructuredData, organizationStructuredData];

  return (
    <div className="min-h-screen bg-gray-900">
      <SEOHead
        title="AnimeHubInsider - Watch Anime Online | Stream HD Anime Episodes"
        description="Watch your favorite anime series and movies online in HD quality. Stream the latest anime episodes, discover new series, and enjoy unlimited anime content on AnimeHubInsider."
        keywords="anime, watch anime online, anime streaming, anime episodes, anime movies, HD anime, anime series, manga, otaku, japanese animation, subbed anime, dubbed anime, trending anime, popular anime"
        image={dailyFeaturedAnime ? getAnimeImage(dailyFeaturedAnime) : "/og-image.jpg"}
        url="/"
        type="website"
        structuredData={combinedStructuredData}
        canonical="https://animehubinsider.com/"
      />
      
      {/* Hero Section */}
      <HeroSection 
        featuredAnime={dailyFeaturedAnime || trendingAnime?.[0]} 
        loading={trendingLoading || popularLoading} 
      />
      
      {/* Special For You Section */}
      <ContentSection
        title="Special for You"
        content={transformedTrendingAnime}
        loading={trendingLoading}
        error={trendingError}
        contentType="tv"
        isAnime={true}
        autoSlide={true}
        slideInterval={5000}
      />

      {/* Popular Movies Section */}
      <ContentSection
        title="Popular Movies"
        content={popularMovies}
        loading={popularMoviesLoading}
        error={popularMoviesError}
        contentType="movie"
        autoSlide={true}
        slideInterval={6000}
      />

      {/* Latest Movies Section */}
      <ContentSection
        title="Latest Movies"
        content={latestMovies}
        loading={latestMoviesLoading}
        error={latestMoviesError}
        contentType="movie"
        autoSlide={true}
        slideInterval={5500}
      />

      {/* Trending Movies Section */}
      <ContentSection
        title="Trending Movies"
        content={trendingMovies}
        loading={trendingMoviesLoading}
        error={trendingMoviesError}
        contentType="movie"
        autoSlide={true}
        slideInterval={5000}
      />

      {/* Latest TV Shows Section */}
      <ContentSection
        title="Latest TV Shows"
        content={latestTVShows}
        loading={latestTVLoading}
        error={latestTVError}
        contentType="tv"
        autoSlide={true}
        slideInterval={5500}
      />



      {/* Popular K-Dramas Section */}
      <ContentSection
        title="Popular K-Dramas"
        content={koreanDramas}
        loading={koreanDramasLoading}
        error={koreanDramasError}
        contentType="tv"
        autoSlide={true}
        slideInterval={6500}
      />



      {/* Popular Anime Section */}
      <ContentSection
        title="Popular Anime"
        content={animeContent}
        loading={animeContentLoading}
        error={animeContentError}
        contentType="tv"
        autoSlide={true}
        slideInterval={5000}
      />

      {/* Anime Movies Section */}
      <AnimeMoviesSection
        title="Anime Movies"
        subtitle="Latest anime movie collection"
        autoSlide={true}
        slideInterval={6000}
        color="purple"
      />

      {/* English Dubs Section */}
      <EnglishDubsSection
        title="English Dubs"
        subtitle="Popular anime with English dubbing"
        autoSlide={true}
        slideInterval={6500}
        color="green"
      />

      {/* Popular TV Shows Section */}
      <ContentSection
        title="Popular TV Shows"
        content={popularTVShows}
        loading={popularTVLoading}
        error={popularTVError}
        contentType="tv"
        autoSlide={true}
        slideInterval={5500}
      />

      {/* Featured Collections Section */}
      <section className="py-8 sm:py-12 lg:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-6 sm:mb-8">Featured Collections</h2>
          {trendingLoading || popularLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="bg-gray-800 rounded-lg p-4 sm:p-6 animate-pulse">
                  <div className="h-5 sm:h-6 bg-gray-700 rounded mb-3 sm:mb-4"></div>
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {Array.from({ length: 3 }).map((_, itemIndex) => (
                      <div key={itemIndex}>
                        <div className="w-full h-24 sm:h-32 bg-gray-700 rounded-lg mb-2"></div>
                        <div className="h-3 sm:h-4 bg-gray-700 rounded"></div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : trendingError || popularError ? (
            <div className="text-center text-red-400">Error loading featured collections</div>
          ) : featuredCollections.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
              {featuredCollections.map((collection, index) => (
                <div key={index} className="bg-gray-800 rounded-lg p-4 sm:p-6">
                  <h3 className="text-lg sm:text-xl font-semibold text-white mb-3 sm:mb-4">{collection.title}</h3>
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {collection.items.map((anime) => (
                      <Link
                        key={anime.id}
                        to={`/anime/${anime.id}`}
                        className="group cursor-pointer"
                      >
                        <img
                          src={anime.image}
                          alt={anime.title}
                          className="w-full h-24 sm:h-32 object-cover rounded-lg group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=200&h=300&fit=crop";
                          }}
                        />
                        <p className="text-xs sm:text-sm text-gray-300 mt-1 sm:mt-2 truncate">{anime.title}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-400">No collections available at the moment.</div>
          )}
        </div>
      </section>

      {/* Trending Now Section */}
      <section className="py-8 sm:py-12 lg:py-16 px-4 sm:px-6 lg:px-8 bg-gray-800">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-6 sm:mb-8">Trending Now</h2>
          {trendingLoading ? (
            <div className="text-center text-white">Loading trending anime...</div>
          ) : trendingError ? (
            <div className="text-center text-red-400">Error loading trending anime</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4 lg:gap-6">
              {trendingAnime.slice(0, 6).map((anime) => (
                <Link
                  key={anime.id}
                  to={`/anime/${anime.id}`}
                  className="group cursor-pointer"
                >
                  <div className="relative">
                    <img
                      src={anime.coverImage?.large || anime.coverImage?.medium || "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=200&h=300&fit=crop"}
                      alt={anime.title?.english || anime.title?.romaji}
                      className="w-full h-48 sm:h-56 lg:h-64 object-cover rounded-lg group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-1 sm:top-2 right-1 sm:right-2 bg-black bg-opacity-70 text-yellow-400 px-1 sm:px-2 py-1 rounded text-xs sm:text-sm font-medium">
                      ★ {anime.averageScore ? (anime.averageScore / 10).toFixed(1) : 'N/A'}
                    </div>
                  </div>
                  <h3 className="text-white font-medium mt-2 sm:mt-3 text-xs sm:text-sm leading-tight">{anime.title?.english || anime.title?.romaji}</h3>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>



      {/* Most Popular Section */}
      <section className="py-8 sm:py-12 lg:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-6 sm:mb-8">Most Popular</h2>
          {popularLoading ? (
            <div className="text-center text-white">Loading popular anime...</div>
          ) : popularError ? (
            <div className="text-center text-red-400">Error loading popular anime</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4 lg:gap-6">
              {popularAnime.slice(0, 18).map((anime) => (
                <Link
                  key={anime.id}
                  to={`/anime/${anime.id}`}
                  className="group cursor-pointer"
                >
                  <div className="relative">
                    <img
                      src={anime.coverImage?.large || anime.coverImage?.medium || "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=200&h=300&fit=crop"}
                      alt={anime.title?.english || anime.title?.romaji}
                      className="w-full h-48 sm:h-56 lg:h-64 object-cover rounded-lg group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-1 sm:top-2 right-1 sm:right-2 bg-black bg-opacity-70 text-yellow-400 px-1 sm:px-2 py-1 rounded text-xs sm:text-sm font-medium">
                      ★ {anime.averageScore ? (anime.averageScore / 10).toFixed(1) : 'N/A'}
                    </div>
                    <div className="absolute bottom-1 sm:bottom-2 left-1 sm:left-2 bg-black bg-opacity-70 text-gray-300 px-1 sm:px-2 py-1 rounded text-xs">
                      {anime.startDate?.year || 'N/A'}
                    </div>
                  </div>
                  <h3 className="text-white font-medium mt-2 sm:mt-3 text-xs sm:text-sm leading-tight">{anime.title?.english || anime.title?.romaji}</h3>
                </Link>
              ))}
            </div>
          )}
          
          {/* Show More Button */}
          <div className="text-center mt-8 sm:mt-12">
            <Link
              to="/catalog"
              className="bg-gray-800 hover:bg-gray-700 text-white px-6 sm:px-8 py-2 sm:py-3 rounded-lg font-medium transition-colors inline-flex items-center gap-2 text-sm sm:text-base"
            >
              Show More
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 border-t border-gray-800 py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div className="sm:col-span-2 lg:col-span-1">
              <h3 className="text-white font-bold text-lg mb-3 sm:mb-4">AnimeHubInsider</h3>
              <p className="text-gray-400 text-sm">
                Your ultimate destination for anime streaming and discovery.
              </p>
            </div>
            
            <div>
              <h4 className="text-white font-medium mb-3 sm:mb-4">Browse</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/catalog" className="text-gray-400 hover:text-white transition-colors">Catalog</Link></li>
                <li><Link to="/collections" className="text-gray-400 hover:text-white transition-colors">Collections</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-medium mb-3 sm:mb-4">Account</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/login" className="text-gray-400 hover:text-white transition-colors">Login</Link></li>
                <li><Link to="/signup" className="text-gray-400 hover:text-white transition-colors">Sign Up</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-medium mb-3 sm:mb-4">Connect</h4>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z"/>
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.402.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.357-.629-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24.009 12.017 24.009c6.624 0 11.99-5.367 11.99-11.988C24.007 5.367 18.641.001.012.001z"/>
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-6 sm:mt-8 pt-6 sm:pt-8 text-center">
            <p className="text-gray-400 text-sm">
              © 2024 AnimeHubInsider. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;