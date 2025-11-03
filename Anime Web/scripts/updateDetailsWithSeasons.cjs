const fs = require('fs');
const path = require('path');

// Function to generate episode data for a specific season
function generateSeasonEpisodes(seriesSlug, season, episodeCount) {
  const episodes = [];
  
  for (let episode = 1; episode <= episodeCount; episode++) {
    episodes.push({
      title: `${season}x${episode}\n\t\t\t\t\t\t\t\t\t\tFood Wars! Shokugeki no Soma ${season}x${episode}\n\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\t\tView`,
      link: `https://watchanimeworld.in/episode/${seriesSlug}-${season}x${episode}/`
    });
  }
  
  return episodes;
}

// Function to update Food Wars with proper season structure
function updateFoodWarsSeasons() {
  const detailsPath = path.join(__dirname, '../data/watchanimeworld_details.json');
  const publicDetailsPath = path.join(__dirname, '../public/data/watchanimeworld_details.json');
  
  console.log('🔄 Reading current details file...');
  
  // Read the current details file
  const detailsData = JSON.parse(fs.readFileSync(detailsPath, 'utf8'));
  
  // Find Food Wars entry
  const foodWarsIndex = detailsData.items.findIndex(item => 
    item.title.includes('Food Wars') || item.title.includes('Shokugeki no Soma')
  );
  
  if (foodWarsIndex === -1) {
    console.error('❌ Food Wars entry not found!');
    return;
  }
  
  console.log(`✅ Found Food Wars at index ${foodWarsIndex}`);
  
  const foodWarsEntry = detailsData.items[foodWarsIndex];
  const seriesSlug = 'food-wars-shokugeki-no-soma';
  
  // Generate episodes for all seasons
  const allSeasons = [
    { season: 1, episodes: 24 }, // Season 1: 24 episodes
    { season: 2, episodes: 13 }, // Season 2: 13 episodes  
    { season: 3, episodes: 24 }, // Season 3: 24 episodes
    { season: 4, episodes: 12 }, // Season 4: 12 episodes
    { season: 5, episodes: 13 }  // Season 5: 13 episodes
  ];
  
  console.log('🎬 Generating episodes for all seasons...');
  
  // Create new episodes array with all seasons
  const newEpisodes = [];
  
  allSeasons.forEach(({ season, episodes }) => {
    console.log(`  📺 Season ${season}: ${episodes} episodes`);
    const seasonEpisodes = generateSeasonEpisodes(seriesSlug, season, episodes);
    newEpisodes.push(...seasonEpisodes);
  });
  
  // Update the Food Wars entry
  foodWarsEntry.episodes = newEpisodes;
  
  // Add season metadata for better organization
  foodWarsEntry.seasons = allSeasons.map(({ season, episodes }) => ({
    season: season,
    episodeCount: episodes,
    title: `Season ${season}`
  }));
  
  console.log(`✅ Updated Food Wars with ${newEpisodes.length} total episodes across ${allSeasons.length} seasons`);
  
  // Write back to both files
  console.log('💾 Saving updated details...');
  
  // Save to data folder
  fs.writeFileSync(detailsPath, JSON.stringify(detailsData, null, 2));
  console.log(`✅ Updated: ${detailsPath}`);
  
  // Save to public folder
  fs.writeFileSync(publicDetailsPath, JSON.stringify(detailsData, null, 2));
  console.log(`✅ Updated: ${publicDetailsPath}`);
  
  // Generate summary
  console.log(`\n📊 SUMMARY:`);
  console.log(`${'='.repeat(60)}`);
  console.log(`Series: ${foodWarsEntry.title}`);
  console.log(`Total Episodes: ${newEpisodes.length}`);
  console.log(`Seasons: ${allSeasons.length}`);
  
  allSeasons.forEach(({ season, episodes }) => {
    console.log(`  Season ${season}: ${episodes} episodes`);
  });
  
  console.log(`\n🎯 Sample Season 3 Episodes:`);
  const season3Episodes = newEpisodes.filter(ep => ep.link.includes('-3x'));
  season3Episodes.slice(0, 5).forEach((ep, index) => {
    console.log(`  ${index + 1}. ${ep.link}`);
  });
  
  if (season3Episodes.length > 5) {
    console.log(`  ... and ${season3Episodes.length - 5} more Season 3 episodes`);
  }
  
  return {
    totalEpisodes: newEpisodes.length,
    seasons: allSeasons.length,
    season3Episodes: season3Episodes.length
  };
}

// Function to clean up JavaScript season selectors from all entries
function cleanupJavaScriptSelectors() {
  const detailsPath = path.join(__dirname, '../data/watchanimeworld_details.json');
  const publicDetailsPath = path.join(__dirname, '../public/data/watchanimeworld_details.json');
  
  console.log('🧹 Cleaning up JavaScript season selectors...');
  
  const detailsData = JSON.parse(fs.readFileSync(detailsPath, 'utf8'));
  let cleanedCount = 0;
  
  detailsData.items.forEach((item, itemIndex) => {
    const originalLength = item.episodes.length;
    
    // Remove JavaScript season selectors
    item.episodes = item.episodes.filter(episode => {
      const isJavaScript = episode.link && episode.link.includes('javascript:void(0)');
      if (isJavaScript) {
        cleanedCount++;
      }
      return !isJavaScript;
    });
    
    if (item.episodes.length !== originalLength) {
      console.log(`  🧹 Cleaned ${originalLength - item.episodes.length} JavaScript selectors from: ${item.title}`);
    }
  });
  
  // Save cleaned data
  fs.writeFileSync(detailsPath, JSON.stringify(detailsData, null, 2));
  fs.writeFileSync(publicDetailsPath, JSON.stringify(detailsData, null, 2));
  
  console.log(`✅ Removed ${cleanedCount} JavaScript season selectors total`);
  
  return cleanedCount;
}

// Main execution
async function main() {
  console.log('🚀 Starting details update process...');
  console.log(`${'='.repeat(60)}\n`);
  
  try {
    // First clean up JavaScript selectors
    const cleanedCount = cleanupJavaScriptSelectors();
    
    console.log('');
    
    // Then update Food Wars with proper seasons
    const updateResult = updateFoodWarsSeasons();
    
    console.log(`\n🎉 UPDATE COMPLETE!`);
    console.log(`${'='.repeat(60)}`);
    console.log(`✅ Cleaned ${cleanedCount} JavaScript selectors`);
    console.log(`✅ Added ${updateResult.totalEpisodes} Food Wars episodes`);
    console.log(`✅ Organized into ${updateResult.seasons} seasons`);
    console.log(`✅ Season 3 now has ${updateResult.season3Episodes} episodes`);
    
  } catch (error) {
    console.error('❌ Error updating details:', error.message);
    console.error(error.stack);
  }
}

if (require.main === module) {
  main();
}

module.exports = { updateFoodWarsSeasons, cleanupJavaScriptSelectors };