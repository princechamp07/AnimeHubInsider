import { generateMovieSlug, generateTVShowSlug } from './slugUtils';

interface SitemapUrl {
  loc: string;
  lastmod?: string;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: number;
}

interface Movie {
  id: number | string;
  title: string;
  release_date?: string;
}

interface TVShow {
  id: number | string;
  name: string;
  first_air_date?: string;
}

interface Anime {
  id: number | string;
  title: string;
  startDate?: string;
}

interface SitemapData {
  movies?: Movie[];
  tvShows?: TVShow[];
  anime?: Anime[];
}

export const generateSitemap = (data: SitemapData = {}): string => {
  const baseUrl = 'https://animehubinsider.com';
  const currentDate = new Date().toISOString().split('T')[0];
  
  const urls: SitemapUrl[] = [
    // Static pages with high priority
    {
      loc: baseUrl,
      lastmod: currentDate,
      changefreq: 'daily',
      priority: 1.0
    },
    {
      loc: `${baseUrl}/movies`,
      lastmod: currentDate,
      changefreq: 'daily',
      priority: 0.9
    },
    {
      loc: `${baseUrl}/tv-shows`,
      lastmod: currentDate,
      changefreq: 'daily',
      priority: 0.9
    },
    {
      loc: `${baseUrl}/catalog`,
      lastmod: currentDate,
      changefreq: 'daily',
      priority: 0.8
    },
    {
      loc: `${baseUrl}/news`,
      lastmod: currentDate,
      changefreq: 'daily',
      priority: 0.8
    },
    {
      loc: `${baseUrl}/collections`,
      lastmod: currentDate,
      changefreq: 'weekly',
      priority: 0.7
    },
    {
      loc: `${baseUrl}/download`,
      lastmod: currentDate,
      changefreq: 'monthly',
      priority: 0.6
    }
  ];

  // Add movie pages
  if (data.movies) {
    data.movies.forEach((movie: Movie) => {
      if (movie.id && movie.title) {
        const slug = generateMovieSlug(movie.title, Number(movie.id));
        
        urls.push({
          loc: `${baseUrl}/movie/${slug}`,
          lastmod: movie.release_date || currentDate,
          changefreq: 'weekly',
          priority: 0.7
        });
      }
    });
  }

  // Add TV show pages
  if (data.tvShows) {
    data.tvShows.forEach((show: TVShow) => {
      if (show.id && show.name) {
        const slug = generateTVShowSlug(show.name, Number(show.id));
        
        urls.push({
          loc: `${baseUrl}/tv/${slug}`,
          lastmod: show.first_air_date || currentDate,
          changefreq: 'weekly',
          priority: 0.7
        });
      }
    });
  }

  // Add anime pages
  if (data.anime) {
    data.anime.forEach((anime: Anime) => {
      if (anime.id && anime.title) {
        const slug = anime.title.toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-')
          .trim();
        
        urls.push({
          loc: `${baseUrl}/anime/${anime.id}/${slug}`,
          lastmod: anime.startDate || currentDate,
          changefreq: 'weekly',
          priority: 0.8
        });
      }
    });
  }



  // Generate XML
  const xmlHeader = '<?xml version="1.0" encoding="UTF-8"?>\n';
  const urlsetOpen = '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">\n';
  const urlsetClose = '</urlset>';

  const urlEntries = urls.map(url => {
    let entry = '  <url>\n';
    entry += `    <loc>${url.loc}</loc>\n`;
    if (url.lastmod) {
      entry += `    <lastmod>${url.lastmod}</lastmod>\n`;
    }
    if (url.changefreq) {
      entry += `    <changefreq>${url.changefreq}</changefreq>\n`;
    }
    if (url.priority !== undefined) {
      entry += `    <priority>${url.priority.toFixed(1)}</priority>\n`;
    }
    entry += '  </url>\n';
    return entry;
  }).join('');

  return xmlHeader + urlsetOpen + urlEntries + urlsetClose;
};

// SitemapGenerator class for dynamic sitemap generation
export class SitemapGenerator {
  private baseUrl: string;
  private urls: SitemapUrl[] = [];

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
    this.addStaticPages();
  }

  private addStaticPages(): void {
    const currentDate = new Date().toISOString().split('T')[0];
    
    // Add all static routes from App.tsx
    const staticPages = [
      { path: '/', priority: 1.0, changefreq: 'daily' as const },
      { path: '/catalog', priority: 0.9, changefreq: 'daily' as const },
      { path: '/movies', priority: 0.9, changefreq: 'daily' as const },
      { path: '/tv-shows', priority: 0.9, changefreq: 'daily' as const },

      { path: '/collections', priority: 0.7, changefreq: 'weekly' as const },
      { path: '/profile', priority: 0.6, changefreq: 'monthly' as const },
      { path: '/download', priority: 0.6, changefreq: 'monthly' as const },
      { path: '/sitemap', priority: 0.5, changefreq: 'monthly' as const },
      { path: '/login', priority: 0.4, changefreq: 'yearly' as const },
      { path: '/signup', priority: 0.4, changefreq: 'yearly' as const }
    ];

    staticPages.forEach(page => {
      this.urls.push({
        loc: `${this.baseUrl}${page.path}`,
        lastmod: currentDate,
        changefreq: page.changefreq,
        priority: page.priority
      });
    });
  }

  addMovieContent(movies: Movie[]): void {
    const currentDate = new Date().toISOString().split('T')[0];
    
    movies.forEach(movie => {
      if (movie.id && movie.title) {
        const slug = generateMovieSlug(movie.title, Number(movie.id));
        
        this.urls.push({
          loc: `${this.baseUrl}/movie/${slug}`,
          lastmod: movie.release_date || currentDate,
          changefreq: 'weekly',
          priority: 0.7
        });
      }
    });
  }

  addTVShowContent(tvShows: TVShow[]): void {
    const currentDate = new Date().toISOString().split('T')[0];
    
    tvShows.forEach(show => {
      if (show.id && show.name) {
        const slug = generateTVShowSlug(show.name, Number(show.id));
        
        this.urls.push({
          loc: `${this.baseUrl}/tv/${slug}`,
          lastmod: show.first_air_date || currentDate,
          changefreq: 'weekly',
          priority: 0.7
        });
      }
    });
  }

  addAnimeContent(anime: { slug: string; updated_at: string }[]): void {
    anime.forEach(item => {
      if (item.slug) {
        // Add both anime detail page and watch page
        this.urls.push({
          loc: `${this.baseUrl}/anime/${item.slug}`,
          lastmod: item.updated_at,
          changefreq: 'weekly',
          priority: 0.8
        });
        
        // Add watch page URL
        this.urls.push({
          loc: `${this.baseUrl}/watch/${item.slug}`,
          lastmod: item.updated_at,
          changefreq: 'weekly',
          priority: 0.9
        });
      }
    });
  }



  generateXML(): string {
    const xmlHeader = '<?xml version="1.0" encoding="UTF-8"?>\n';
    const urlsetOpen = '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">\n';
    const urlsetClose = '</urlset>';

    const urlEntries = this.urls.map(url => {
      let entry = '  <url>\n';
      entry += `    <loc>${url.loc}</loc>\n`;
      if (url.lastmod) {
        entry += `    <lastmod>${url.lastmod}</lastmod>\n`;
      }
      if (url.changefreq) {
        entry += `    <changefreq>${url.changefreq}</changefreq>\n`;
      }
      if (url.priority !== undefined) {
        entry += `    <priority>${url.priority.toFixed(1)}</priority>\n`;
      }
      entry += '  </url>\n';
      return entry;
    }).join('');

    return xmlHeader + urlsetOpen + urlEntries + urlsetClose;
  }

  getUrls(): SitemapUrl[] {
    return [...this.urls];
  }
}

// Generate robots.txt content
export const generateRobotsTxt = (): string => {
  return `User-agent: *
Allow: /

# Allow all major search engines
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: Slurp
Allow: /

User-agent: DuckDuckBot
Allow: /

User-agent: facebookexternalhit
Allow: /

User-agent: Twitterbot
Allow: /

# Disallow admin and private areas
Disallow: /admin/
Disallow: /api/
Disallow: /private/
Disallow: /*.json$
Disallow: /src/
Disallow: /node_modules/

# Allow important pages
Allow: /
Allow: /movies
Allow: /tv-shows
Allow: /catalog
Allow: /news
Allow: /collections
Allow: /anime/*
Allow: /movie/*
Allow: /tv/*
Allow: /series/*

# Sitemap location
Sitemap: https://animehubinsider.com/sitemap.xml

# Crawl delay (be respectful)
Crawl-delay: 1

# Cache directive
Cache-Control: public, max-age=86400`;
};

interface WebManifestIcon {
  src: string;
  sizes: string;
  type: string;
}

interface WebManifest {
  name: string;
  short_name: string;
  description: string;
  start_url: string;
  display: string;
  background_color: string;
  theme_color: string;
  orientation: string;
  icons: WebManifestIcon[];
  categories: string[];
  lang: string;
  dir: string;
}

// Generate site.webmanifest for PWA
export const generateWebManifest = (): WebManifest => {
  return {
    name: "AnimeHubInsider",
    short_name: "AnimeHub",
    description: "Watch your favorite anime series and movies online in HD quality",
    start_url: "/",
    display: "standalone",
    background_color: "#1f2937",
    theme_color: "#1f2937",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/favicon-16x16.png",
        sizes: "16x16",
        type: "image/png"
      },
      {
        src: "/favicon-32x32.png",
        sizes: "32x32",
        type: "image/png"
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png"
      },
      {
        src: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png"
      },
      {
        src: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png"
      }
    ],
    categories: ["entertainment", "video", "anime"],
    lang: "en-US",
    dir: "ltr"
  };
};