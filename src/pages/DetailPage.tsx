import { useEffect, useState, useRef } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { Button } from "../components/ui/button"
import { Skeleton } from "../components/ui/skeleton"
import { Progress } from "../components/ui/progress"
import { Star, Clock, Calendar, Home } from "lucide-react"
import {
    saveWatchProgress,
    getWatchProgress,
    toggleFavorite, // ✅ ADD THIS
} from "../lib/api"
import { Helmet } from "react-helmet-async"

interface Anime {
    id: string;
    title: {
        romaji: string;
        english?: string;
    };
    averageScore?: number;
    seasonYear?: number;
    duration?: number;
    nextAiringEpisode?: {
        airingAt: number;
        episode: number;
    };
    episodes?: number;
    description?: string;
    coverImage: {
        large: string;
    };
}

interface UploadedVideo {
    id: number;
    anime_id: number;
    episode_number: number;
    video_url: string;
    language: string; // ✅ Add this
    uploaded_at: string;
}


const setCache = (key: string, value: any, ttl: number) => {
    const now = Date.now();
    const item = {
        value,
        expiry: now + ttl
    };
    localStorage.setItem(key, JSON.stringify(item));
};

const getCache = (key: string) => {
    const itemStr = localStorage.getItem(key);
    if (!itemStr) return null;

    try {
        const item = JSON.parse(itemStr);
        if (Date.now() > item.expiry) {
            localStorage.removeItem(key); // expired
            return null;
        }
        return item.value;
    } catch {
        return null;
    }
};

function getEpisodeNumber(episodeTitle: string): number {
    const match = episodeTitle.match(/Episode\s+(\d+)/i);
    return match ? parseInt(match[1], 10) : 0;
}

export default function DetailPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const [uploadedVideos, setUploadedVideos] = useState<UploadedVideo[]>([]);
    const [hasLocalVideo, setHasLocalVideo] = useState(false)
    const [localVideoUrl, setLocalVideoUrl] = useState("")
    const [anime, setAnime] = useState<Anime | null>(null);

    const [dbEpisodes, setDbEpisodes] = useState<string[]>([]);
    const [dbEpisodeIframes, setDbEpisodeIframes] = useState<string[]>([]);
    const [showDbEpisodes, setShowDbEpisodes] = useState(false);
    const [currentDbEpisode, setCurrentDbEpisode] = useState<string | null>(null);


    const [isLoading, setIsLoading] = useState(true)
    const [isFav, setIsFav] = useState(false)
    const [currentEpisode, setCurrentEpisode] = useState(1)
    const [allEpisodes, setAllEpisodes] = useState(0)
    const [animeTitle, setAnimeTitle] = useState("")
    const [timeLeft, setTimeLeft] = useState("Loading...")
    const [nextEpisodeDate, setNextEpisodeDate] = useState<Date | null>(null)
    const [showOnePieceTimer, setShowOnePieceTimer] = useState(false)
    const [selectedRange, setSelectedRange] = useState<string>("")
    const [isDubMode, setIsDubMode] = useState(false); // for toggling playback mode
    const [useFallbackPlayer, setUseFallbackPlayer] = useState(false);
    const [isSubAvailable, setIsSubAvailable] = useState(false);
    const [isDubAvailable, setIsDubAvailable] = useState(false);
    const [playerSource, setPlayerSource] = useState("vidsrc");
    const [embedTitle, setEmbedTitle] = useState("");
    const [searchError, setSearchError] = useState("");


    const playerRef = useRef<HTMLIFrameElement | null>(null)
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

    console.log(useFallbackPlayer)
    console.log(searchError)

    const attemptFetchDetails = async (id: string): Promise<Anime | null> => {

        try {
            setIsLoading(true);
            // Use AniList API to fetch anime details (including airing time)
            const query = `
                query {
                    Media(id: ${id}, type: ANIME) {
                        title {
                            romaji
                            english
                        }
                        nextAiringEpisode {
                            airingAt
                            episode
                        }
                        episodes
                        duration
                        description
                        coverImage {
                            large
                        }
                    }
                }
            `;

            const response = await fetch("https://animehubinsider.com/anilist-proxy.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ query })
            });

            const result = await response.json();
            const details = result.data.Media as Anime;


            if (details) {
                return details;
            }
            return null;
        } catch (error) {
            console.error("Error fetching anime details:", error);
            return null;
        } finally {
            setIsLoading(false);
        }
    };


    useEffect(() => {
        if (!id) return;

        const TTL_24_HOURS = 24 * 60 * 60 * 1000;

        const loadDetails = async () => {
            setIsLoading(true);

            try {
                // Get or fetch anime details
                let details = getCache(`anime-details-${id}`);
                if (!details) {
                    details = await attemptFetchDetails(id);
                    if (!details) {
                        setAnime(null);
                        return;
                    }
                    setCache(`anime-details-${id}`, details, TTL_24_HOURS);
                    console.log("Fetched and cached anime details");
                } else {
                    console.log("Loaded anime details from cache");
                }

                setAnime(details);

                console.log("nextAiringEpisode:", details.nextAiringEpisode);
                console.log("episodes from details:", details.episodes);

                if (
                    details.nextAiringEpisode &&
                    details.nextAiringEpisode.episode != null &&
                    details.nextAiringEpisode.episode > 1
                ) {
                    setAllEpisodes(details.nextAiringEpisode.episode - 1);
                    setShowOnePieceTimer(true);
                    setNextEpisodeDate(new Date(details.nextAiringEpisode.airingAt * 1000));
                } else {
                    setAllEpisodes(details.episodes || 0);
                    setShowOnePieceTimer(false);
                    setNextEpisodeDate(null);
                }
                // Always fetch uploaded videos fresh
                try {
                    const res = await fetch(`https://animehubinsider.com/get_uploaded_videos.php?anime_id=${id}`);
                    const data: UploadedVideo[] = await res.json();
                    console.log("Uploaded videos fetched:", data);
                    setUploadedVideos(data);

                    // ✅ Set default video to Hindi if available
                    const hindiVideo = data.find(v => v.language?.toLowerCase() === "hindi");
                    const defaultVideo = hindiVideo || data[0];

                    if (defaultVideo) {
                        setLocalVideoUrl(defaultVideo.video_url);
                        setHasLocalVideo(true);
                    }

                } catch (videoError) {
                    console.error("Failed to fetch uploaded videos:", videoError);
                }


                const englishTitle = details.title?.english || details.title?.romaji || "";
                if (isOnePiece(englishTitle)) {
                    setEmbedTitle("one-piece");
                    setAnimeTitle("one-piece");

                    return;
                }

                const rawTitle = englishTitle.toLowerCase().trim();
                const searchKey = `2anime-search-${rawTitle}`;
                let searchData = getCache(searchKey);

                if (!searchData) {
                    try {
                        const searchUrl = `https://animehubinsider.com/proxy.php?endpoint=search&q=${encodeURIComponent(rawTitle)}`;
                        const res = await fetch(searchUrl);
                        if (!res.ok) throw new Error("Search response not OK");

                        searchData = await res.json();
                        if (!searchData?.length) throw new Error("No search results");

                        setCache(searchKey, searchData, TTL_24_HOURS);
                        console.log("Fetched and cached 2anime search");
                    } catch (searchError) {
                        console.warn("2anime search failed:", searchError);
                        const fallbackTitle = details.title?.romaji
                            ?.toLowerCase()
                            ?.replace(/[^a-z0-9]+/g, "-")
                            ?.replace(/^-+|-+$/g, "");
                        setEmbedTitle(fallbackTitle);
                        setAnimeTitle(fallbackTitle);

                        setSearchError("No 2anime video found.");
                        return;
                    }
                } else {
                    console.log("Loaded 2anime search from cache");
                }

                setSearchResults(searchData);
                const hasDub = searchData.some((result: any) =>
                    result.link_url.includes("-dub")
                );
                setIsDubAvailable(hasDub);

                const linkUrl = searchData[0].link_url;
                const cleanedTitle = linkUrl
                    .replace(/-dub/g, "")
                    .replace(/-episode-\d+$/g, "")
                    .replace(/-$/g, "");
                setEmbedTitle(cleanedTitle);
                setAnimeTitle(cleanedTitle);

            } catch (err) {
                console.error("Failed to load anime details", err);
                setAnime(null);
            } finally {
                setIsLoading(false);
            }
        };

        loadDetails();
    }, [id]);

    useEffect(() => {
        if (!anime) return;
        // If user has watch progress, use it
        const lastWatched = getWatchProgress(anime.id);
        if (lastWatched) {
            setCurrentEpisode(Number(lastWatched));
        } else {
            // Use latest available episode
            // If airing, latest released is nextAiringEpisode.episode - 1
            // If finished, use episodes count
            const latestEpisode = anime.nextAiringEpisode?.episode
                ? anime.nextAiringEpisode.episode - 1
                : (anime.episodes || 1);
            setCurrentEpisode(latestEpisode);
        }
    }, [anime]);


    const sortedDbEpisodes = [...dbEpisodes].sort(
        (a, b) => getEpisodeNumber(a) - getEpisodeNumber(b)
    );

    useEffect(() => {
        setUseFallbackPlayer(false); // Reset to try vidsrc on new episode
    }, [currentEpisode, id, isDubMode]);

    useEffect(() => {
        if (!id || !currentEpisode) return;
        checkVidsrcAvailability(id, currentEpisode);
    }, [id, currentEpisode]);



    const isOnePiece = (title: string) =>
        title.toLowerCase().includes("one piece");


    const formatTimeLeft = (nextAiringDate: Date) => {
        const now = new Date();
        const timeDiff = nextAiringDate.getTime() - now.getTime();

        // If the episode is already live, return this message
        if (timeDiff <= 0) return "The episode is live!";

        // Calculate the difference in time
        const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);

        // Format and return the string in the desired format
        return `Ep ${anime?.nextAiringEpisode?.episode}: ${days}d ${hours}h ${minutes}m ${seconds}s`;
    };


    useEffect(() => {
        if (anime?.nextAiringEpisode) {
            const nextAiring = anime.nextAiringEpisode.airingAt;
            const episodeNumber = anime.nextAiringEpisode.episode;

            setNextEpisodeDate(new Date(nextAiring * 1000)); // Convert from Unix timestamp
            setAllEpisodes(episodeNumber - 1); // Store the total episodes
            setShowOnePieceTimer(true); // Show the timer for countdown

            // Calculate the time left every second
            timerRef.current = setInterval(() => {
                setTimeLeft(formatTimeLeft(new Date(nextAiring * 1000)));
            }, 1000);
        }
        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        };
    }, [anime]);

    const checkVidsrcAvailability = async (animeId: string, episode: number) => {
        const check = async (type: "sub" | "dub") => {
            try {
                const res = await fetch(`https://vidsrc.cc/v2/embed/anime/ani${animeId}/${episode}/${type}`, {
                    method: "HEAD"
                });
                return res.ok;
            } catch {
                return false;
            }
        };

        const [subAvailable, dubAvailable] = await Promise.all([
            check("sub"),
            check("dub")
        ]);

        setIsSubAvailable(subAvailable);
        setIsDubAvailable(dubAvailable);
    };



    useEffect(() => {
        if (showOnePieceTimer && nextEpisodeDate) {
            timerRef.current = setInterval(() => {
                setTimeLeft(formatTimeLeft(nextEpisodeDate))
            }, 1000)
        }

        return () => {
            if (timerRef.current !== null) {
                clearInterval(timerRef.current)
            }
        }
    }, [showOnePieceTimer, nextEpisodeDate])


    const playEpisode = (episodeNumber: number) => {
        if (!embedTitle || !id) return;
        setCurrentEpisode(episodeNumber);
        saveWatchProgress(id, episodeNumber);

        // Debug: Show available uploadedVideos and what we're looking for
        console.log("uploadedVideos:", uploadedVideos);
        console.log("Looking for anime_id:", Number(id), "episode_number:", episodeNumber);

        // Try to find an uploaded video for the given episode
        const uploadedVideo = uploadedVideos.find(
            (vid) => vid.anime_id === Number(id) && vid.episode_number === episodeNumber
        );

        if (uploadedVideo) {
            console.log("Found uploaded video:", uploadedVideo);
            setLocalVideoUrl(uploadedVideo.video_url);
            setHasLocalVideo(true);
        } else {
            console.log("No uploaded video found for this episode.");
            setLocalVideoUrl("");
            setHasLocalVideo(false);
            const dubSuffix = isDubMode ? "-dub" : "";
            const sourceTitle = embedTitle === "one-piece" ? "one-piece" : embedTitle;
            if (playerRef.current) {
                playerRef.current.src = `https://2anime.xyz/embed/${sourceTitle}${dubSuffix}-episode-${episodeNumber}`;
            }
        }
    };



    const handlePrevEpisode = () => {
        if (currentEpisode > 1) playEpisode(currentEpisode - 1)
    }

    const handleNextEpisode = () => {
        if (currentEpisode < allEpisodes) playEpisode(currentEpisode + 1)
    }

    const setupEpisodeRanges = () => {
        if (allEpisodes === 0) return []
        const totalRanges = Math.ceil(allEpisodes / 50)
        return Array.from({ length: totalRanges }, (_, i) => {
            const start = i * 50 + 1
            const end = Math.min((i + 1) * 50, allEpisodes)
            return { value: `${start}-${end}`, label: `Episodes ${start}-${end}` }
        })
    }

    const loadEpisodeButtons = (start: number, end: number) => {
        return Array.from({ length: end - start + 1 }, (_, i) => {
            const episode = i + start
            return (
                <Button
                    key={episode}
                    variant={episode === currentEpisode ? "default" : "outline"}
                    onClick={() => playEpisode(episode)}
                >
                    Ep {episode}
                </Button>
            )
        })
    }

    // Toggle favorite status handler
    const handleToggleFavorite = async () => {
        if (!anime) return;
        try {
            const newStatus = toggleFavorite({
                id: anime.id,
                title: { romaji: anime.title.romaji }, // or just anime.title if you want
                coverImage: { large: anime.coverImage.large }
            });

            setIsFav(newStatus);
        } catch (error) {
            console.error("Failed to toggle favorite:", error);
        }
    };

    useEffect(() => {
        if (currentEpisode && allEpisodes) {
            playEpisode(currentEpisode);
        }
        // eslint-disable-next-line
    }, [currentEpisode, allEpisodes]);



    const episodeRanges = setupEpisodeRanges()
    const [currentStart, currentEnd] = selectedRange
        ? selectedRange.split("-").map(Number)
        : episodeRanges.length > 0
            ? episodeRanges[0].value.split("-").map(Number)
            : [1, Math.min(50, allEpisodes)]

    useEffect(() => {
        if (episodeRanges.length > 0 && !selectedRange) {
            setSelectedRange(episodeRanges[episodeRanges.length - 1].value)
        }
    }, [episodeRanges, selectedRange])



    const fetchDbEpisodeIframes = async (episodeTitle: string) => {
        const res = await fetch(
            `https://animehubinsider.com/insert_episodes/get_iframes.php?anilist_id=${id}&episode_title=${encodeURIComponent(episodeTitle)}`
        );
        if (!res.ok) return;
        const iframes = await res.json();
        setDbEpisodeIframes(iframes);
        setCurrentDbEpisode(episodeTitle);
    };

    const fetchDbEpisodes = async () => {
        const res = await fetch(
            `https://animehubinsider.com/insert_episodes/get_episodes.php?anilist_id=${id}`
        );
        if (!res.ok) return;
        const episodes = await res.json();
        if (episodes.length > 0) {
            setDbEpisodes(episodes);
            setShowDbEpisodes(true);
            // Sort episodes by number
            const sorted = [...episodes].sort(
                (a, b) => getEpisodeNumber(a) - getEpisodeNumber(b)
            );
            // Try to find episode 1, or use the first episode
            const epToShow = sorted.find((ep) => getEpisodeNumber(ep) === 1) || sorted[0];
            if (epToShow) fetchDbEpisodeIframes(epToShow);
        } else {
            setDbEpisodes([]);
            setShowDbEpisodes(false);
        }
    };

    let src = "";
    if (playerSource === "vidsrc") {
        src = `https://vidsrc.cc/v2/embed/anime/ani${id}/${currentEpisode}/${isDubMode ? "dub" : "sub"}?autoPlay=true&autoSkipIntro=true`;
    } else if (playerSource === "2anime") {
        src = `https://2anime.xyz/embed/${animeTitle}${isDubMode ? "-dub" : ""}-episode-${currentEpisode}`;
    } else if (playerSource === "vidapi") {
        // linkUrl required for vidapi.xyz, e.g., "one-piece"
        src = `https://vidapi.xyz/embed/anime/${animeTitle}${isDubMode ? "-dub" : ""}-episode-${currentEpisode}`;
    }

    // Fallback logic: if vidsrc fails, auto-switch to 2anime
    const handleError = () => {
        if (playerSource === "vidsrc") {
            console.warn("vidsrc.cc failed, falling back to 2anime player");
            setPlayerSource("2anime");
        }
    };

    if (isLoading) {
        return (
            <div className="container mx-auto px-4 py-8">
                <Skeleton className="h-10 w-3/4 mb-4" />
                <Skeleton className="h-6 w-1/2 mb-6" />
                <Skeleton className="h-4 w-full mb-2" />
            </div>
        )
    }

    if (!anime) {
        return (
            <div className="container mx-auto px-4 py-8 text-center">
                <h1 className="text-2xl font-bold mb-4">Anime not found</h1>
                <Button onClick={() => navigate("/")} className="mt-4">
                    <Home className="mr-2 h-4 w-4" /> Back to Home
                </Button>
            </div>
        )
    }

    return (

        <div className="container mx-auto px-4 py-8">
            {anime && (
                <Helmet>
                    <title>{anime.title.english || anime.title.romaji} - Watch Anime Free in HD | AnimeHubInsider</title>
                    <meta
                        name="description"
                        content={`Stream ${anime.title.english || anime.title.romaji} anime online for free. ${anime.description?.replace(/<[^>]+>/g, "").slice(0, 150) || ""} Watch in HD like ZoroTV, 9anime, Gogoanime, and more.`}
                    />
                    <meta property="og:title" content={`${anime.title.english || anime.title.romaji} - Watch Anime on AnimeHubInsider`} />
                    <meta
                        property="og:description"
                        content={`Watch ${anime.title.english || anime.title.romaji} anime episodes online. ${anime.description?.replace(/<[^>]+>/g, "").slice(0, 150) || ""} Free streaming in HD, sub & dub - ZoroTV and 9anime alternative.`}
                    />
                    <meta property="og:image" content={anime.coverImage.large} />
                    <meta property="og:type" content="video.movie" />
                    <meta property="og:url" content={`https://animehubinsider.com/anime/${anime.id}`} />
                    <meta
                        name="keywords"
                        content={`${anime.title.english || anime.title.romaji}, watch ${anime.title.english || anime.title.romaji} online, ${anime.title.romaji} anime, free anime streaming, anime subbed, anime dubbed, ZoroTV, 9anime, Gogoanime, Animixplay, Animepahe, AnimeHubInsider, HD anime episodes, watch anime without ads`}
                    />
                </Helmet>


            )}
            {/* ✅ Telegram Banner */}
            <div className="bg-blue-600 text-white text-center py-3 mb-2 px-4">
                <a
                    href="https://t.me/Animehubinsider"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold hover:underline"
                >
                    📢 Join our official Telegram group for updates!
                </a>
            </div>
            <div className="flex flex-col md:flex-row gap-8">

                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
                    <div className="relative w-full md:w-[300px] rounded-lg overflow-hidden">
                        <img
                            src={anime.coverImage.large || "/placeholder.svg"}
                            alt={`Cover image for ${anime.title.romaji || 'Anime'}`}
                            className="w-full object-cover"
                        />
                    </div>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }} className="flex-1">
                    <h1 className="text-3xl font-bold mb-2">{anime.title.romaji}</h1>
                    {anime.title.english && anime.title.english !== anime.title.romaji && (
                        <h2 className="text-xl text-muted-foreground mb-4">{anime.title.english}</h2>
                    )}

                    <div className="flex flex-wrap items-center gap-3 mb-6">
                        {anime.averageScore && (
                            <div className="flex items-center">
                                <Star className="text-yellow-500 mr-1" size={18} />
                                <span>{(anime.averageScore / 10).toFixed(1)}/10</span>
                            </div>
                        )}
                        {anime.seasonYear && (
                            <div className="flex items-center">
                                <Calendar className="text-muted-foreground mr-1" size={16} />
                                <span>{anime.seasonYear}</span>
                            </div>
                        )}
                        {anime.duration && (
                            <div className="flex items-center">
                                <Clock className="text-muted-foreground mr-1" size={16} />
                                <span>{anime.duration} min</span>
                            </div>
                        )}
                    </div>

                    <p
                        className="text-lg mb-8"
                        dangerouslySetInnerHTML={{ __html: anime.description ?? '' }}
                    />


                    <div className="flex flex-wrap gap-2 mb-4">
                        <Button onClick={() => playEpisode(currentEpisode)}>Watch Now</Button>
                        <div className="relative">
                            <Button
                                onClick={() => setShowDropdown(!showDropdown)}
                            >
                                Switch Server
                            </Button>

                            {showDropdown && (
                                <div className="absolute z-50 bg-black text-white border rounded-md mt-2 w-64 max-h-60 overflow-y-auto shadow-lg">
                                    {searchResults.length > 0 ? (
                                        searchResults.map((result, index) => {
                                            const isDubVersion = result.link_url.includes("-dub");
                                            const cleanedTitle = result.link_url
                                                .replace(/-dub/g, "")
                                                .replace(/-episode-\d+$/g, "")
                                                .replace(/-$/g, "");

                                            return (
                                                <div
                                                    key={index}
                                                    onClick={() => {
                                                        setEmbedTitle(cleanedTitle);
                                                        setAnimeTitle(cleanedTitle);
                                                        setIsDubMode(isDubVersion); // set the dub mode based on clicked item

                                                        setHasLocalVideo(false); // reset local video

                                                        if (playerRef.current) {
                                                            const suffix = isDubVersion ? "-dub" : "";
                                                            playerRef.current.src = `https://2anime.xyz/embed/${cleanedTitle}${suffix}-episode-1`;
                                                        }

                                                        setShowDropdown(false);
                                                    }}
                                                    className="p-2 hover:bg-gray-100 cursor-pointer text-sm"
                                                >
                                                    {result.title}
                                                </div>
                                            );
                                        })
                                    ) : (
                                        <div className="p-2 text-sm text-gray-500">No results found</div>
                                    )}
                                </div>
                            )}

                        </div>

                        <Button
                            onClick={() => setPlayerSource("vidsrc")}
                            className={`px-4 py-2 rounded ${playerSource === "vidsrc" ? "bg-blue-700 text-white" : "bg-gray-200 text-black"}`}
                        >
                            HD 1
                        </Button>
                        <Button
                            onClick={() => setPlayerSource("2anime")}
                            className={`px-4 py-2 rounded ${playerSource === "2anime" ? "bg-blue-700 text-white" : "bg-gray-200 text-black"}`}
                        >
                            HD 2
                        </Button>
                        <Button
                            onClick={() => setPlayerSource("vidapi")}
                            className={`px-4 py-2 rounded ${playerSource === "vidapi" ? "bg-blue-700 text-white" : "bg-gray-200 text-black"}`}
                        >
                            HD 3
                        </Button>

                        {(isDubAvailable || isSubAvailable) && (
                            <div className="flex gap-2">
                                {isSubAvailable && (
                                    <Button
                                        variant={!isDubMode ? "default" : "outline"}
                                        onClick={() => {
                                            setIsDubMode(false);
                                            setHasLocalVideo(false);
                                            playEpisode(currentEpisode);
                                        }}
                                    >
                                        Sub
                                    </Button>
                                )}
                                {isDubAvailable && (
                                    <Button
                                        variant={isDubMode ? "default" : "outline"}
                                        onClick={() => {
                                            setIsDubMode(true);
                                            setHasLocalVideo(false);
                                            playEpisode(currentEpisode);
                                        }}
                                    >
                                        Dub
                                    </Button>
                                )}
                            </div>
                        )}


                        <Button
                            variant={isFav ? "default" : "outline"}
                            onClick={handleToggleFavorite}
                        >
                            {isFav ? "★ Favorited" : "☆ Add to Favorites"}
                        </Button>

                        <Button
                            onClick={fetchDbEpisodes}
                            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded mb-4"
                        >
                            Multi Lang Episodes
                        </Button>


                    </div>

                    <p className="text-lg uppercase font-bold text-red-600 mb-8">
                        if current server keeps loading or no video click on HD 2, HD 3
                    </p>

                    {showOnePieceTimer && nextEpisodeDate && (
                        <div className="bg-muted p-4 rounded-lg">
                            <h3 className="font-semibold mb-2">Next Episode Countdown</h3>
                            <p>{timeLeft}</p> {/* Displays the formatted countdown */}
                        </div>
                    )}

                </motion.div>
            </div >

            {/* --- Database Episodes and Player --- */}
            {
                showDbEpisodes && dbEpisodes.length > 0 ? (
                    <div className="mt-8">
                        {/* --- Iframe Player --- */}
                        {currentDbEpisode && dbEpisodeIframes.length > 0 && (
                            <div className="bg-muted rounded-lg p-4 mb-8">
                                <h2 className="text-2xl font-bold mb-4">Watch Episode {getEpisodeNumber(currentDbEpisode)}</h2>
                                <iframe
                                    src={dbEpisodeIframes[0]}
                                    width="100%"
                                    height="500"
                                    frameBorder="0"
                                    allowFullScreen
                                    style={{ marginBottom: "1rem" }}
                                />
                            </div>
                        )}

                        {/* --- Episode List --- */}
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.4 }} className="mt-8">
                            <div className="bg-muted p-4 rounded-lg">
                                <div className="flex justify-between items-center mb-4">
                                    <h2 className="text-2xl font-bold">Episodes</h2>
                                </div>
                                <div className="grid grid-cols-4 gap-4">
                                    {sortedDbEpisodes.map((ep, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => fetchDbEpisodeIframes(ep)}
                                            className={`py-2 px-4 rounded cursor-pointer text-center border hover:bg-blue-400 transition ${ep === currentDbEpisode ? "bg-blue-800 font-bold" : "bg-black"
                                                }`}
                                        >
                                            Ep{getEpisodeNumber(ep)}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </motion.div>

                    </div>
                ) : (
                    <div className="mt-8">
                        {/* --- Your current episode list and player goes here --- */}
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }} className="mt-8">
                            <div className="bg-muted rounded-lg p-4">
                                <h2 className="text-2xl font-bold mb-4">Watch Episode {currentEpisode}</h2>
                                <div className="relative aspect-video mb-4">
                                    {hasLocalVideo ? (
                                        <video key={localVideoUrl} controls className="w-full h-full">
                                            <source src={localVideoUrl} type="video/mp4" />
                                            Your browser does not support the video tag.
                                        </video>
                                    ) : (
                                        <iframe
                                            ref={playerRef}
                                            id="anime-player"
                                            src={src}
                                            className="w-full h-full rounded-lg"
                                            allowFullScreen
                                            onError={handleError}
                                            title="Anime Player"
                                        ></iframe>
                                    )}
                                </div>

                                <Progress value={(currentEpisode / allEpisodes) * 100} className="mb-4" />

                                <div className="flex justify-between items-center">
                                    <Button variant="outline" onClick={handlePrevEpisode} disabled={currentEpisode <= 1}>
                                        Previous
                                    </Button>
                                    <span className="text-sm">
                                        Episode {currentEpisode} of {allEpisodes || "?"}
                                    </span>
                                    <Button variant="outline" onClick={handleNextEpisode} disabled={currentEpisode >= allEpisodes}>
                                        Next
                                    </Button>
                                </div>
                            </div>
                        </motion.div>

                        {allEpisodes > 0 && (
                            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.4 }} className="mt-8">
                                <div className="bg-muted p-4 rounded-lg">
                                    <div className="flex justify-between items-center mb-4">
                                        <h2 className="text-2xl font-bold">Episodes</h2>
                                        <select
                                            value={selectedRange}
                                            onChange={(e) => setSelectedRange(e.target.value)}
                                            className="border p-2 rounded-md text-sm"
                                        >
                                            {episodeRanges.map((range) => (
                                                <option key={range.value} value={range.value}>
                                                    {range.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="grid grid-cols-4 gap-4">
                                        {loadEpisodeButtons(currentStart, currentEnd)}
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </div>
                )
            }

        </div >
    )
}
