const axios = require('axios');

async function generateSeasonEpisodeLinks(seriesSlug, season, maxEpisodes = 25) {
  console.log(`🎬 Generating Season ${season} episodes for: ${seriesSlug}`);
  console.log(`📺 Testing up to ${maxEpisodes} episodes...\n`);
  
  const validEpisodes = [];
  const baseUrl = `https://watchanimeworld.in/episode/${seriesSlug}-${season}x`;
  
  // Test episodes sequentially to find valid ones
  for (let episode = 1; episode <= maxEpisodes; episode++) {
    const episodeUrl = `${baseUrl}${episode}/`;
    
    try {
      const response = await axios.head(episodeUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Safari/537.36'
        },
        timeout: 5000
      });
      
      if (response.status === 200) {
        validEpisodes.push({
          episode: episode,
          url: episodeUrl,
          title: `Episode ${episode}`
        });
        console.log(`✅ Episode ${episode}: ${episodeUrl}`);
      }
    } catch (error) {
      if (error.response && error.response.status === 404) {
        console.log(`❌ Episode ${episode}: Not found (404)`);
        // If we hit 3 consecutive 404s, assume we've reached the end
        if (episode > 3) {
          let consecutive404s = 1;
          for (let i = episode - 1; i >= Math.max(1, episode - 2); i--) {
            const prevUrl = `${baseUrl}${i}/`;
            try {
              await axios.head(prevUrl, { timeout: 3000 });
              break;
            } catch (e) {
              if (e.response && e.response.status === 404) {
                consecutive404s++;
              }
            }
          }
          if (consecutive404s >= 3) {
            console.log(`🛑 Stopping search after ${consecutive404s} consecutive 404s`);
            break;
          }
        }
      } else {
        console.log(`⚠️  Episode ${episode}: Error - ${error.message}`);
      }
    }
    
    // Small delay to be respectful
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  
  console.log(`\n📊 RESULTS:`);
  console.log(`✅ Found ${validEpisodes.length} valid episodes for Season ${season}`);
  
  if (validEpisodes.length > 0) {
    console.log(`\n📋 Episode List:`);
    validEpisodes.forEach(ep => {
      console.log(`  ${ep.episode}. ${ep.url}`);
    });
    
    // Generate JSON format for easy integration
    console.log(`\n📄 JSON Format:`);
    console.log(JSON.stringify({
      season: season,
      episodes: validEpisodes
    }, null, 2));
  }
  
  return validEpisodes;
}

// Function to extract series slug from URL
function extractSeriesSlug(url) {
  const match = url.match(/\/series\/([^\/]+)\/?$/);
  return match ? match[1] : null;
}

// Main execution
async function main() {
  // Your specific case
  const seriesUrl = 'https://watchanimeworld.in/series/food-wars-shokugeki-no-soma/';
  const seriesSlug = extractSeriesSlug(seriesUrl);
  const season = 3;
  
  if (!seriesSlug) {
    console.error('❌ Could not extract series slug from URL');
    return;
  }
  
  console.log(`🎯 Series: ${seriesSlug}`);
  console.log(`📺 Season: ${season}`);
  console.log(`🔗 Base URL: ${seriesUrl}\n`);
  
  const episodes = await generateSeasonEpisodeLinks(seriesSlug, season);
  
  if (episodes.length === 0) {
    console.log('\n💡 Suggestions:');
    console.log('1. Check if the series slug is correct');
    console.log('2. Try different season numbers');
    console.log('3. The season might not be available yet');
    console.log('4. The URL pattern might be different for this series');
  }
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { generateSeasonEpisodeLinks, extractSeriesSlug };