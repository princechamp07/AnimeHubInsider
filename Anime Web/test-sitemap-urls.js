// Test script to verify sitemap URL generation
import { SitemapGenerator } from './src/utils/sitemapGenerator.js';
import { generateAnimeSlug } from './src/utils/slugUtils.js';

// Create a test sitemap generator
const generator = new SitemapGenerator('https://animehubinsider.com');

// Test anime data (similar to what would come from the API)
const testAnime = [
  {
    slug: generateAnimeSlug('Comedy na Hero ni Nareta Nara', 169917),
    updated_at: new Date().toISOString()
  },
  {
    slug: generateAnimeSlug('Attack on Titan', 16498),
    updated_at: new Date().toISOString()
  }
];

console.log('Test anime slugs:');
testAnime.forEach(anime => {
  console.log(`- ${anime.slug}`);
});

// Add anime content to sitemap
generator.addAnimeContent(testAnime);

// Get all URLs
const urls = generator.getUrls();

console.log('\nGenerated URLs:');
urls.forEach(url => {
  if (url.loc.includes('comedy-na-hero') || url.loc.includes('attack-on-titan')) {
    console.log(`- ${url.loc}`);
  }
});

console.log('\nExpected format: https://animehubinsider.com/watch/comedy-na-hero-ni-nareta-nara-169917');
console.log('Actual format should match the expected format above.');