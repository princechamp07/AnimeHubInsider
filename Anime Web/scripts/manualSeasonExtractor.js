import axios from 'axios';
import { load as loadHtml } from 'cheerio';

// Simple function to get real episode links for a specific season
async function getSeasonEpisodeLinks(seriesUrl, postId, seasonNumber) {
  console.log(`🔍 Extracting Season ${seasonNumber} episodes for post ${postId}`);
  console.log(`📄 Series URL: ${seriesUrl}`);
  
  const baseUrl = new URL(seriesUrl).origin;
  
  // Method 1: Try AJAX request to get episodes
  console.log('\n📡 Method 1: Trying AJAX requests...');
  
  const ajaxAttempts = [
    {
      url: `${baseUrl}/wp-admin/admin-ajax.php`,
      data: {
        action: 'get_episodes',
        post_id: postId,
        season: seasonNumber
      }
    },
    {
      url: `${baseUrl}/wp-admin/admin-ajax.php`,
      data: {
        action: 'load_episodes',
        series_id: postId,
        season_number: seasonNumber
      }
    },
    {
      url: `${baseUrl}/ajax/episodes`,
      data: {
        id: postId,
        season: seasonNumber
      }
    }
  ];

  for (const attempt of ajaxAttempts) {
    try {
      console.log(`  🎯 Trying: ${attempt.url}`);
      
      const response = await axios.post(attempt.url, new URLSearchParams(attempt.data), {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Safari/537.36',
          'Content-Type': 'application/x-www-form-urlencoded',
          'X-Requested-With': 'XMLHttpRequest',
          'Referer': seriesUrl
        },
        timeout: 10000
      });

      if (response.data && response.data.length > 10) {
        console.log(`  ✅ Got response! Parsing...`);
        
        // Parse HTML response
        const $ = loadHtml(response.data);
        const episodes = [];
        
        $('a').each((_, el) => {
          const href = $(el).attr('href');
          const title = $(el).text().trim() || $(el).attr('title') || '';
          
          if (href && href.includes('episode') && !href.includes('javascript:')) {
            const fullUrl = href.startsWith('http') ? href : baseUrl + href;
            episodes.push({
              title: title || `Episode ${episodes.length + 1}`,
              link: fullUrl,
              number: episodes.length + 1
            });
          }
        });
        
        if (episodes.length > 0) {
          console.log(`  🎉 Found ${episodes.length} episodes via AJAX!`);
          return episodes;
        }
      }
    } catch (error) {
      console.log(`  ❌ Failed: ${error.message}`);
    }
  }

  // Method 2: URL pattern construction
  console.log('\n🏗️  Method 2: Constructing episode URLs...');
  
  // Extract series slug from URL
  const urlPath = new URL(seriesUrl).pathname;
  const slug = urlPath.split('/').filter(part => part.length > 0).pop();
  console.log(`  📝 Using slug: ${slug}`);
  
  const patterns = [
    `${baseUrl}/episode/${slug}-${seasonNumber}x{ep}/`,
    `${baseUrl}/episode/${slug}-s${seasonNumber}e{ep}/`,
    `${baseUrl}/episode/${slug}-season-${seasonNumber}-episode-{ep}/`,
    `${baseUrl}/watch/${slug}-${seasonNumber}x{ep}/`,
    `${baseUrl}/${slug}-${seasonNumber}x{ep}/`,
    `${baseUrl}/episode/${slug}-{ep}/` // For single season series
  ];

  for (const pattern of patterns) {
    console.log(`  🔧 Testing pattern: ${pattern.replace('{ep}', 'XX')}`);
    
    const episodes = [];
    
    // Test first episode to see if pattern works
    const testUrl = pattern.replace('{ep}', '01');
    
    try {
      const response = await axios.head(testUrl, {
        timeout: 5000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Safari/537.36'
        }
      });

      if (response.status === 200) {
        console.log(`    ✅ Pattern works! Getting all episodes...`);
        
        // Get episodes 1-24 (reasonable limit)
        for (let ep = 1; ep <= 24; ep++) {
          const episodeUrl = pattern.replace('{ep}', ep.toString().padStart(2, '0'));
          
          try {
            const epResponse = await axios.head(episodeUrl, { timeout: 3000 });
            if (epResponse.status === 200) {
              episodes.push({
                title: `Episode ${ep}`,
                link: episodeUrl,
                number: ep
              });
            } else {
              break; // No more episodes
            }
          } catch {
            break; // No more episodes
          }
          
          // Small delay
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        if (episodes.length > 0) {
          console.log(`  🎉 Found ${episodes.length} episodes with pattern!`);
          return episodes;
        }
      }
    } catch (error) {
      console.log(`    ❌ Pattern failed: ${error.message}`);
    }
  }

  console.log(`\n❌ No episodes found for Season ${seasonNumber}`);
  return [];
}

// Quick test function
async function quickTest() {
  // Example usage - replace with your actual values
  const testCases = [
    {
      seriesUrl: 'https://watchanimeworld.in/series/food-wars-shokugeki-no-soma/',
      postId: '352',
      seasonNumber: '3'
    }
  ];

  for (const test of testCases) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`🎬 Testing: ${test.seriesUrl}`);
    console.log(`📺 Post ID: ${test.postId}, Season: ${test.seasonNumber}`);
    console.log(`${'='.repeat(60)}`);
    
    const episodes = await getSeasonEpisodeLinks(
      test.seriesUrl,
      test.postId,
      test.seasonNumber
    );
    
    console.log(`\n📋 RESULTS:`);
    if (episodes.length > 0) {
      console.log(`✅ Found ${episodes.length} episodes:`);
      episodes.slice(0, 10).forEach((ep, index) => {
        console.log(`  ${index + 1}. ${ep.title}`);
        console.log(`     🔗 ${ep.link}`);
      });
      
      if (episodes.length > 10) {
        console.log(`  ... and ${episodes.length - 10} more episodes`);
      }
    } else {
      console.log(`❌ No episodes found`);
    }
  }
}

// Export for use in other scripts
export { getSeasonEpisodeLinks };

// Run test if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  quickTest().catch(console.error);
}

// Manual usage example:
/*
import { getSeasonEpisodeLinks } from './manualSeasonExtractor.js';

const episodes = await getSeasonEpisodeLinks(
  'https://watchanimeworld.in/series/your-anime/',
  '352',  // post ID from data-post attribute
  '3'     // season number from data-season attribute
);

console.log('Episodes:', episodes);
*/