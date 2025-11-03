const axios = require('axios');

async function testUrlPattern(basePattern, season, episode) {
  const url = basePattern.replace('{season}', season).replace('{episode}', episode);
  
  try {
    const response = await axios.head(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Safari/537.36'
      },
      timeout: 5000
    });
    return response.status === 200;
  } catch (error) {
    return false;
  }
}

async function findAvailableSeasons(seriesSlug) {
  console.log(`🔍 Searching for available seasons of: ${seriesSlug}\n`);
  
  // Different URL patterns to try
  const patterns = [
    `https://watchanimeworld.in/episode/${seriesSlug}-{season}x{episode}/`,
    `https://watchanimeworld.in/episode/${seriesSlug}-s{season}e{episode}/`,
    `https://watchanimeworld.in/episode/${seriesSlug}-season-{season}-episode-{episode}/`,
    `https://watchanimeworld.in/episode/${seriesSlug}-{season}-{episode}/`,
    `https://watchanimeworld.in/watch/${seriesSlug}-{season}x{episode}/`,
    `https://watchanimeworld.in/${seriesSlug}-{season}x{episode}/`,
    `https://watchanimeworld.in/episode/${seriesSlug}-{episode}/`, // No season in URL
  ];
  
  const results = {};
  
  for (let patternIndex = 0; patternIndex < patterns.length; patternIndex++) {
    const pattern = patterns[patternIndex];
    console.log(`🎯 Testing pattern ${patternIndex + 1}: ${pattern}`);
    
    let foundAny = false;
    
    // Test seasons 1-5
    for (let season = 1; season <= 5; season++) {
      // Test first few episodes of each season
      for (let episode = 1; episode <= 3; episode++) {
        const isValid = await testUrlPattern(pattern, season, episode);
        
        if (isValid) {
          const actualUrl = pattern.replace('{season}', season).replace('{episode}', episode);
          console.log(`  ✅ Season ${season}, Episode ${episode}: ${actualUrl}`);
          
          if (!results[pattern]) {
            results[pattern] = {};
          }
          if (!results[pattern][season]) {
            results[pattern][season] = [];
          }
          results[pattern][season].push(episode);
          foundAny = true;
        }
        
        // Small delay
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }
    
    if (!foundAny) {
      console.log(`  ❌ No episodes found with this pattern`);
    }
    
    console.log('');
  }
  
  // Special test for pattern without season numbers
  console.log(`🎯 Testing episodes without season numbers...`);
  const noSeasonPattern = `https://watchanimeworld.in/episode/${seriesSlug}-{episode}/`;
  let foundNoSeason = false;
  
  for (let episode = 1; episode <= 50; episode++) {
    const url = noSeasonPattern.replace('{episode}', episode);
    const isValid = await testUrlPattern(noSeasonPattern, 1, episode); // season doesn't matter here
    
    if (isValid) {
      console.log(`  ✅ Episode ${episode}: ${url}`);
      foundNoSeason = true;
      
      if (!results[noSeasonPattern]) {
        results[noSeasonPattern] = { 'all': [] };
      }
      results[noSeasonPattern]['all'].push(episode);
    } else if (episode > 10 && !foundNoSeason) {
      // Stop if we haven't found anything after 10 episodes
      break;
    }
    
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  if (!foundNoSeason) {
    console.log(`  ❌ No episodes found without season numbers`);
  }
  
  return results;
}

async function main() {
  const seriesSlug = 'food-wars-shokugeki-no-soma';
  
  console.log(`🎬 Analyzing: ${seriesSlug}`);
  console.log(`${'='.repeat(60)}\n`);
  
  const results = await findAvailableSeasons(seriesSlug);
  
  console.log(`\n📊 SUMMARY:`);
  console.log(`${'='.repeat(60)}`);
  
  if (Object.keys(results).length === 0) {
    console.log(`❌ No episodes found with any tested pattern`);
    console.log(`\n💡 This could mean:`);
    console.log(`   1. The series uses a completely different URL structure`);
    console.log(`   2. Episodes are loaded dynamically via JavaScript`);
    console.log(`   3. The series slug is incorrect`);
    console.log(`   4. The episodes require authentication`);
  } else {
    Object.entries(results).forEach(([pattern, seasons]) => {
      console.log(`\n✅ Pattern: ${pattern}`);
      Object.entries(seasons).forEach(([season, episodes]) => {
        console.log(`   Season ${season}: Episodes ${episodes.join(', ')}`);
      });
    });
    
    console.log(`\n🎯 RECOMMENDED APPROACH:`);
    const bestPattern = Object.keys(results)[0];
    console.log(`Use pattern: ${bestPattern}`);
    
    // Generate example URLs for Season 3
    if (bestPattern.includes('{season}')) {
      console.log(`\n📋 Season 3 URLs would be:`);
      for (let ep = 1; ep <= 12; ep++) {
        const url = bestPattern.replace('{season}', 3).replace('{episode}', ep);
        console.log(`   Episode ${ep}: ${url}`);
      }
    }
  }
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { findAvailableSeasons, testUrlPattern };