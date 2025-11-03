import axios from 'axios';
import { load as loadHtml } from 'cheerio';

// Function to extract real episode links from season selectors
async function extractSeasonEpisodes(seriesUrl, postId, seasonNumber) {
  try {
    console.log(`🔍 Extracting episodes for Season ${seasonNumber} of post ${postId}`);
    
    // Get the base URL
    const baseUrl = new URL(seriesUrl).origin;
    
    // Method 1: Try AJAX request (most common for dynamic content)
    const ajaxEndpoints = [
      `${baseUrl}/wp-admin/admin-ajax.php`,
      `${baseUrl}/ajax/episodes`,
      `${baseUrl}/api/episodes`
    ];

    for (const endpoint of ajaxEndpoints) {
      try {
        console.log(`📡 Trying AJAX endpoint: ${endpoint}`);
        
        const response = await axios.post(endpoint, new URLSearchParams({
          action: 'get_episodes',
          post_id: postId,
          season: seasonNumber
        }), {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Safari/537.36',
            'Content-Type': 'application/x-www-form-urlencoded',
            'X-Requested-With': 'XMLHttpRequest',
            'Referer': seriesUrl
          },
          timeout: 10000
        });

        if (response.data) {
          console.log(`✅ AJAX Response:`, response.data);
          
          // Parse HTML response if it's HTML
          if (typeof response.data === 'string' && response.data.includes('<')) {
            const $ = loadHtml(response.data);
            const episodes = [];
            
            $('a[href*="episode"], a[href*="watch"], .episode-link').each((_, el) => {
              const link = $(el).attr('href');
              const title = $(el).text().trim() || $(el).attr('title') || '';
              if (link && !link.includes('javascript:')) {
                episodes.push({ title, link });
              }
            });
            
            return episodes;
          }
          
          // If it's JSON, try to extract episode data
          if (typeof response.data === 'object') {
            return response.data;
          }
        }
      } catch (error) {
        console.log(`❌ AJAX failed for ${endpoint}:`, error.message);
      }
    }

    // Method 2: Try to construct episode URLs based on patterns
    console.log(`🔧 Trying URL pattern construction...`);
    return await constructEpisodeUrls(seriesUrl, seasonNumber);
    
  } catch (error) {
    console.error(`❌ Error extracting season ${seasonNumber}:`, error.message);
    return [];
  }
}

async function constructEpisodeUrls(seriesUrl, seasonNumber) {
  const episodes = [];
  const baseUrl = new URL(seriesUrl).origin;
  
  // Extract series slug from URL
  const urlPath = new URL(seriesUrl).pathname;
  const slug = urlPath.split('/').filter(part => part.length > 0).pop();
  
  console.log(`🏗️  Constructing URLs with slug: ${slug}`);
  
  // Common episode URL patterns
  const patterns = [
    `${baseUrl}/episode/${slug}-${seasonNumber}x{ep}/`,
    `${baseUrl}/episode/${slug}-s${seasonNumber}e{ep}/`,
    `${baseUrl}/episode/${slug}-season-${seasonNumber}-episode-{ep}/`,
    `${baseUrl}/watch/${slug}-${seasonNumber}x{ep}/`,
    `${baseUrl}/${slug}-${seasonNumber}x{ep}/`,
    `${baseUrl}/episode/${slug}-{ep}/` // Single season format
  ];

  // Test first few episodes to find working pattern
  for (let ep = 1; ep <= 5; ep++) {
    for (const pattern of patterns) {
      const episodeUrl = pattern.replace('{ep}', ep.toString().padStart(2, '0'));
      
      try {
        const response = await axios.head(episodeUrl, {
          timeout: 5000,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Safari/537.36'
          }
        });

        if (response.status === 200) {
          console.log(`✅ Found working pattern: ${pattern}`);
          episodes.push({
            title: `Episode ${ep}`,
            link: episodeUrl,
            number: ep,
            season: seasonNumber
          });
          
          // If we found a working pattern, continue with it
          if (episodes.length === 1) {
            // Get more episodes with this pattern
            for (let nextEp = ep + 1; nextEp <= 24; nextEp++) {
              const nextUrl = pattern.replace('{ep}', nextEp.toString().padStart(2, '0'));
              try {
                const nextResponse = await axios.head(nextUrl, { timeout: 3000 });
                if (nextResponse.status === 200) {
                  episodes.push({
                    title: `Episode ${nextEp}`,
                    link: nextUrl,
                    number: nextEp,
                    season: seasonNumber
                  });
                } else {
                  break;
                }
              } catch {
                break;
              }
              
              // Small delay to avoid overwhelming server
              await new Promise(resolve => setTimeout(resolve, 100));
            }
          }
          return episodes;
        }
      } catch (error) {
        // URL doesn't exist, continue
      }
    }
  }

  return episodes;
}

// Example usage function
async function testSeasonExtraction() {
  // Example: Extract Season 3 episodes for post 352
  const testCases = [
    {
      seriesUrl: 'https://watchanimeworld.in/series/example-anime/',
      postId: '352',
      seasonNumber: '3'
    }
  ];

  for (const testCase of testCases) {
    console.log(`\n🎬 Testing: ${testCase.seriesUrl}`);
    console.log(`📺 Post ID: ${testCase.postId}, Season: ${testCase.seasonNumber}`);
    
    const episodes = await extractSeasonEpisodes(
      testCase.seriesUrl,
      testCase.postId,
      testCase.seasonNumber
    );
    
    console.log(`\n📋 Results for Season ${testCase.seasonNumber}:`);
    if (episodes.length > 0) {
      episodes.forEach((ep, index) => {
        console.log(`  ${index + 1}. ${ep.title} - ${ep.link}`);
      });
    } else {
      console.log('  ❌ No episodes found');
    }
    
    console.log(`\n📊 Total episodes found: ${episodes.length}`);
  }
}

// Manual extraction function you can use
export async function getSeasonEpisodes(seriesUrl, postId, seasonNumber) {
  return await extractSeasonEpisodes(seriesUrl, postId, seasonNumber);
}

// Run test if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  testSeasonExtraction().then(() => {
    console.log('\n✅ Test completed!');
  }).catch(error => {
    console.error('❌ Test failed:', error);
  });
}

export default { extractSeasonEpisodes, getSeasonEpisodes };