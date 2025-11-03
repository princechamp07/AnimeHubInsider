import React, { useEffect } from 'react';
import { SitemapGenerator } from '../utils/sitemapGenerator';
import { getTrendingAnime, getPopularAnime, getAnimeTitle } from '../services/anilistApi';
import { getPopularMovies, getPopularTVShows } from '../services/tmdbApi';
import { generateAnimeSlug } from '../utils/slugUtils';

const Sitemap: React.FC = () => {
  useEffect(() => {
    const generateSitemap = async () => {
      try {
        const generator = new SitemapGenerator('https://animehubinsider.com');
        
        // Add dynamic content
        try {
          // Add trending anime
          const trendingAnime = await getTrendingAnime();
          if (trendingAnime?.Page?.media) {
            // Transform anime data to match interface
            const animeContent = trendingAnime.Page.media.slice(0, 50).map(anime => ({
              slug: generateAnimeSlug(getAnimeTitle(anime), anime.id),
              updated_at: new Date().toISOString()
            }));
            generator.addAnimeContent(animeContent);
          }
          
          // Add popular anime
          const popularAnime = await getPopularAnime();
          if (popularAnime?.Page?.media) {
            // Transform anime data to match interface
            const animeContent = popularAnime.Page.media.slice(0, 50).map(anime => ({
              slug: generateAnimeSlug(getAnimeTitle(anime), anime.id),
              updated_at: new Date().toISOString()
            }));
            generator.addAnimeContent(animeContent);
          }
          
          // Add popular movies
          const moviesResponse = await getPopularMovies(1);
          if (moviesResponse?.results) {
            generator.addMovieContent(moviesResponse.results);
          }
          
          // Add popular TV shows
          const tvShowsResponse = await getPopularTVShows(1);
          if (tvShowsResponse?.results) {
            generator.addTVShowContent(tvShowsResponse.results);
          }
        } catch (error) {
          console.error('Error fetching dynamic content for sitemap:', error);
        }
        
        // Generate and download sitemap
        const sitemapXml = generator.generateXML();
        
        // Create and download the sitemap file
        const blob = new Blob([sitemapXml], { type: 'application/xml' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'sitemap.xml';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        console.log('Sitemap generated successfully!');
      } catch (error) {
        console.error('Error generating sitemap:', error);
      }
    };
    
    generateSitemap();
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Sitemap Generator</h1>
        <p className="text-gray-300 mb-8">Generating sitemap.xml with all pages and content...</p>
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
        <p className="text-sm text-gray-400 mt-4">
          The sitemap will be automatically downloaded when ready.
        </p>
      </div>
    </div>
  );
};

export default Sitemap;