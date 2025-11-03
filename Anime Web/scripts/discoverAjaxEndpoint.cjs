const axios = require('axios');
const cheerio = require('cheerio');

async function discoverSeasonEndpoint(seriesUrl) {
  console.log(`🔍 Analyzing: ${seriesUrl}`);
  
  try {
    // First, get the series page to analyze the JavaScript
    const response = await axios.get(seriesUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Safari/537.36'
      }
    });
    
    const $ = cheerio.load(response.data);
    const html = response.data;
    
    console.log('\n📋 Season Selectors Found:');
    $('a[data-season], [data-post][data-season]').each((_, el) => {
      const season = $(el).attr('data-season');
      const post = $(el).attr('data-post');
      const text = $(el).text().trim();
      console.log(`  Season ${season}, Post ${post}: "${text}"`);
    });
    
    console.log('\n🔍 JavaScript Analysis:');
    
    // Look for AJAX-related JavaScript
    const ajaxPatterns = [
      /ajax_url['"]\s*:\s*['"]([^'"]+)['"]/g,
      /wp_ajax_url['"]\s*:\s*['"]([^'"]+)['"]/g,
      /\.post\s*\(\s*['"]([^'"]+)['"]/g,
      /\.ajax\s*\(\s*{[^}]*url\s*:\s*['"]([^'"]+)['"]/g,
      /action\s*:\s*['"]([^'"]+)['"]/g
    ];
    
    const foundEndpoints = new Set();
    const foundActions = new Set();
    
    ajaxPatterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(html)) !== null) {
        if (match[1].includes('ajax') || match[1].includes('wp-admin')) {
          foundEndpoints.add(match[1]);
        } else if (match[1].includes('episode') || match[1].includes('season')) {
          foundActions.add(match[1]);
        }
      }
    });
    
    console.log('\n📡 Potential AJAX Endpoints:');
    foundEndpoints.forEach(endpoint => {
      console.log(`  🎯 ${endpoint}`);
    });
    
    console.log('\n⚡ Potential Actions:');
    foundActions.forEach(action => {
      console.log(`  🔧 ${action}`);
    });
    
    // Look for JavaScript functions that handle season clicks
    const seasonClickPatterns = [
      /function\s+\w*season\w*\s*\([^)]*\)\s*{[^}]*}/gi,
      /\$\([^)]*season[^)]*\)\.click\([^)]*\)/gi,
      /onclick\s*=\s*['"][^'"]*season[^'"]*['"]/gi
    ];
    
    console.log('\n🖱️  Season Click Handlers:');
    seasonClickPatterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(html)) !== null) {
        console.log(`  📝 ${match[0].substring(0, 100)}...`);
      }
    });
    
    // Extract potential episode URL patterns from existing episode links
    console.log('\n🔗 Existing Episode URL Patterns:');
    const episodeLinks = [];
    $('a[href*="episode"], a[href*="watch"]').each((_, el) => {
      const href = $(el).attr('href');
      if (href && !href.includes('javascript:')) {
        episodeLinks.push(href);
      }
    });
    
    // Analyze patterns
    const patterns = new Set();
    episodeLinks.forEach(link => {
      // Extract pattern by replacing numbers with placeholders
      const pattern = link
        .replace(/\d+x\d+/g, '{season}x{episode}')
        .replace(/s\d+e\d+/gi, 's{season}e{episode}')
        .replace(/season-?\d+/gi, 'season-{season}')
        .replace(/episode-?\d+/gi, 'episode-{episode}')
        .replace(/\d{2,}/g, '{number}');
      patterns.add(pattern);
    });
    
    patterns.forEach(pattern => {
      console.log(`  🎯 ${pattern}`);
    });
    
    return {
      endpoints: Array.from(foundEndpoints),
      actions: Array.from(foundActions),
      patterns: Array.from(patterns),
      episodeLinks: episodeLinks.slice(0, 5)
    };
    
  } catch (error) {
    console.error(`❌ Error analyzing ${seriesUrl}:`, error.message);
    return null;
  }
}

// Test with your specific URL
async function runAnalysis() {
  const testUrls = [
    'https://watchanimeworld.in/series/food-wars-shokugeki-no-soma/',
    // Add more URLs here
  ];
  
  for (const url of testUrls) {
    console.log(`\n${'='.repeat(80)}`);
    const analysis = await discoverSeasonEndpoint(url);
    
    if (analysis) {
      console.log('\n📊 SUMMARY:');
      console.log(`  Endpoints found: ${analysis.endpoints.length}`);
      console.log(`  Actions found: ${analysis.actions.length}`);
      console.log(`  URL patterns: ${analysis.patterns.length}`);
      console.log(`  Sample episodes: ${analysis.episodeLinks.length}`);
    }
    
    // Wait between requests
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
}

if (require.main === module) {
  runAnalysis().catch(console.error);
}

module.exports = { discoverSeasonEndpoint };