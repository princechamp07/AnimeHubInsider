<?php

// File to store last notified episodes (make sure your PHP has write permissions)
define('LAST_EPISODES_FILE', __DIR__ . '/last_notified_episodes.json');

// File to log cron executions
define('CRON_LOG_FILE', __DIR__ . '/cron_log.txt');

/**
 * Log message with timestamp to cron_log.txt
 */
function logCronExecution($message) {
    $time = date('Y-m-d H:i:s');
    file_put_contents(CRON_LOG_FILE, "[$time] $message\n", FILE_APPEND);
}

/**
 * Detect how the script was executed (cron, web, or CLI)
 */
function getExecutionSource() {
    if (php_sapi_name() === 'cli') {
        // Running from CLI (could be manual or cron)
        // Check environment variables to differentiate
        if (isset($_SERVER['TERM'])) {
            return 'Manual CLI execution';
        } else {
            return 'Cron job execution';
        }
    } else {
        return 'Web server execution';
    }
}

// Log script start with execution source
logCronExecution("Script started via: " . getExecutionSource());

function loadLastEpisodes() {
    if (!file_exists(LAST_EPISODES_FILE)) {
        return [];
    }
    $json = file_get_contents(LAST_EPISODES_FILE);
    return json_decode($json, true) ?: [];
}

function saveLastEpisodes($data) {
    file_put_contents(LAST_EPISODES_FILE, json_encode($data, JSON_PRETTY_PRINT));
}

/**
 * Generate a URL-friendly anime slug similar to frontend logic
 */
function generateAnimeSlug($title, $id) {
    if (!$title || !$id) {
        return 'anime-' . ($id ?: 'unknown');
    }

    $slug = $title;
    // Lowercase and trim
    $slug = strtolower(trim($slug));
    // Remove anything in parentheses
    $slug = preg_replace('/\s*\(.*?\)\s*/', '', $slug);
    // Remove subtitle after colon
    $slug = preg_replace('/\s*:.*$/', '', $slug);
    // Remove "Season X"
    $slug = preg_replace('/season\s*\d+/i', '', $slug);
    // Remove specific keywords
    $slug = preg_replace('/\b(tv|ova|movie|special)\b/i', '', $slug);
    // Remove all special characters
    $slug = preg_replace('/[^\w\s]/', '', $slug);
    // Replace spaces with hyphens
    $slug = preg_replace('/\s+/', '-', $slug);
    // Replace multiple hyphens with single hyphen
    $slug = preg_replace('/-+/', '-', $slug);
    // Remove leading/trailing hyphens
    $slug = trim($slug, '-');

    $cleanSlug = $slug ?: ('anime-' . $id);
    return $cleanSlug . '-' . $id;
}

/**
 * Generate watch slug with optional episode suffix
 */
function generateWatchSlug($title, $id, $episode = null) {
    $base = generateAnimeSlug($title, $id);
    if ($episode !== null && $episode !== '') {
        return $base . '-episode-' . intval($episode);
    }
    return $base;
}

function queryAniList($query, $variables = []) {
    $url = 'https://graphql.anilist.co';

    $data = json_encode([
        'query' => $query,
        'variables' => $variables
    ]);

    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $data);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json',
        'Accept: application/json'
    ]);

    $response = curl_exec($ch);
    if (curl_errno($ch)) {
        throw new Exception('Curl error: ' . curl_error($ch));
    }
    curl_close($ch);

    return json_decode($response, true);
}

$query = '
query ($page: Int, $perPage: Int, $excludedGenres: [String]) {
  Page(page: $page, perPage: $perPage) {
    pageInfo {
      currentPage
      lastPage
      hasNextPage
    }
    media(type: ANIME, sort: TRENDING_DESC, genre_not_in: $excludedGenres) {
      id
      title {
        romaji
        english
      }
      nextAiringEpisode {
        episode
        airingAt
        timeUntilAiring
      }
      coverImage {
        large
      }
      genres
    }
  }
}
';

$excludedGenres = ['Hentai', 'Ecchi'];
$perPage = 50;
$page = 1;

function formatTimeLeft($seconds) {
    $days = floor($seconds / 86400);
    $hours = floor(($seconds % 86400) / 3600);
    $minutes = floor(($seconds % 3600) / 60);
    $result = [];
    if ($days > 0) $result[] = $days . ' day' . ($days > 1 ? 's' : '');
    if ($hours > 0) $result[] = $hours . ' hour' . ($hours > 1 ? 's' : '');
    if ($minutes > 0) $result[] = $minutes . ' minute' . ($minutes > 1 ? 's' : '');
    return $result ? implode(', ', $result) : 'Less than a minute';
}

// Load last notified episodes from storage
$lastEpisodes = loadLastEpisodes();

try {
    do {
        $variables = [
            'page' => $page,
            'perPage' => $perPage,
            'excludedGenres' => $excludedGenres
        ];

        $result = queryAniList($query, $variables);

        if (!empty($result['data']['Page']['media'])) {
            foreach ($result['data']['Page']['media'] as $anime) {
                if (!isset($anime['nextAiringEpisode'])) {
                    // No upcoming episode info, skip notification
                    continue;
                }

                $title = $anime['title']['english'] ?: $anime['title']['romaji'];
                $image = $anime['coverImage']['large'];
                $animeId = $anime['id'];

                // Correct slug: trim whitespace, replace invalid chars, trim hyphens
                $cleanTitle = trim($title);
               


                $nextEpisode = $anime['nextAiringEpisode']['episode'];
                $episodesAired = $nextEpisode - 1;

                // New route style: /watch/{slug}
                $watchSlug = generateWatchSlug($cleanTitle, $animeId, $episodesAired);
                $episodeLink = "https://animehubinsider.com/watch/" . $watchSlug;

                // Check if this episode is already notified
                $lastNotified = $lastEpisodes[$animeId] ?? 0;

                if ($episodesAired > $lastNotified) {
                    // New episode detected, send notification
                    echo "New episode detected for {$title}: Episode {$episodesAired}\n";
                    logCronExecution("New episode detected for {$title}: Episode {$episodesAired}");

                    sendTelegramNotification($title, $episodesAired, $image, $episodeLink);

                    // Update last notified episode
                    $lastEpisodes[$animeId] = $episodesAired;

                    // Save after each notification to persist state
                    saveLastEpisodes($lastEpisodes);

                    // Delay to avoid Telegram rate limits (adjust as needed)
                    sleep(1);
                } else {
                    echo "No new episode for {$title}, last notified: {$lastNotified}\n";
                    logCronExecution("No new episode for {$title}, last notified: {$lastNotified}");
                }
            }
        } else {
            echo "No trending anime found on page {$page}.\n";
            logCronExecution("No trending anime found on page {$page}.");
        }

        $pageInfo = $result['data']['Page']['pageInfo'];
        $page++;
    } while ($pageInfo['hasNextPage']);

} catch (Exception $e) {
    $errorMsg = "Error: " . htmlspecialchars($e->getMessage());
    echo $errorMsg;
    logCronExecution($errorMsg);
}

function sendTelegramNotification($animeTitle, $episodeNumber, $imageUrl, $episodeLink) {
    $botToken = '8000712916:AAEeylHoN720xtCdB_3FAT8E2k2-dTKUpUE'; // Replace with your bot token
    $channelId = '@Animehubinsider'; // Replace with your channel username

    $message = "🎉 <b>New Episode Released!</b>\n\n" .
               "<b>Anime:</b> {$animeTitle}\n" .
               "<b>Episode:</b> {$episodeNumber}\n\n" .
               "<a href=\"{$episodeLink}\">Watch here on Animehubinsider.com</a>";

    $url = "https://api.telegram.org/bot{$botToken}/sendPhoto";

    $postFields = [
        'chat_id' => $channelId,
        'photo' => $imageUrl,
        'caption' => $message,
        'parse_mode' => 'HTML'
    ];

    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $postFields);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

    $response = curl_exec($ch);
    if (curl_errno($ch)) {
        $error = 'Telegram curl error: ' . htmlspecialchars(curl_error($ch));
        echo $error . "\n";
        logCronExecution($error);
    } else {
        $respData = json_decode($response, true);
        if ($respData['ok']) {
            $successMsg = "Sent notification for {$animeTitle} episode {$episodeNumber}";
            echo $successMsg . "\n";
            logCronExecution($successMsg);
        } else {
            $apiError = "Telegram API error: " . htmlspecialchars($respData['description']);
            echo $apiError . "\n";
            logCronExecution($apiError);
        }
    }
    curl_close($ch);
}

// Log script end
logCronExecution("Script finished.\n");
