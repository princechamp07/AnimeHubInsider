import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import MediaCard from "../components/media-card";
import { Helmet } from "react-helmet";

const ITEMS_PER_PAGE = 24;

const Popular = () => {
    const [popularAnime, setPopularAnime] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        const fetchTrendingAnime = async () => {
            setIsLoading(true);
            try {
                const query = `
          query {
            Page(perPage: 50) {
              media(type: ANIME, sort: TRENDING_DESC) {
                id
                title {
                  romaji
                  english
                  native
                }
                coverImage {
                  large
                  medium
                }
                episodes
                description
                averageScore
                popularity
              }
            }
          }
        `;

                const response = await fetch("https://graphql.anilist.co", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ query }),
                });

                const result = await response.json();
                const trendingAnime = result?.data?.Page?.media ?? [];

                setPopularAnime(trendingAnime);
            } catch (err) {
                console.error("Failed to fetch trending anime from AniList", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchTrendingAnime();
    }, []);

    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const currentAnimes = popularAnime.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    const totalPages = Math.ceil(popularAnime.length / ITEMS_PER_PAGE);

    return (
        <div className="min-h-screen container mx-auto px-4 py-8">
            <Helmet>
                <title>Popular Anime - Watch Online Free in HD | AnimeHubInsider</title>
                <meta
                    name="description"
                    content="Browse and watch trending popular anime online for free in HD. Stream the latest and most popular anime episodes with AnimeHubInsider."
                />
                <meta property="og:title" content="Popular Anime - Watch Online Free in HD | AnimeHubInsider" />
                <meta
                    property="og:description"
                    content="Browse and watch trending popular anime online for free in HD. Stream the latest and most popular anime episodes with AnimeHubInsider."
                />
                <meta property="og:type" content="website" />
                <meta property="og:url" content="https://animehubinsider.com/popular" />
                <meta name="keywords" content="popular anime, trending anime, watch anime online, free anime streaming, anime episodes, anime series, anime movies, AnimeHubInsider, HD anime, watch anime without ads" />
            </Helmet>

            <h1 className="text-4xl font-bold mb-6">Popular Anime</h1>

            {isLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                    {Array(12)
                        .fill(0)
                        .map((_, i) => (
                            <Card key={i} className="overflow-hidden">
                                <Skeleton className="h-[250px] w-full" />
                                <CardContent className="p-4">
                                    <Skeleton className="h-4 w-3/4 mb-2" />
                                    <Skeleton className="h-4 w-1/2" />
                                </CardContent>
                            </Card>
                        ))}
                </div>
            ) : (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 mb-8"
                    >
                        {currentAnimes.map((anime) => (
                            <MediaCard
                                key={anime.id}
                                media={{
                                    id: anime.id,
                                    title: anime.title.english || anime.title.romaji || anime.title.native || "Unknown",
                                    poster: anime.coverImage.large || anime.coverImage.medium,
                                    type: "TV",
                                    badge: `Episodes: ${anime.episodes ?? "?"}`,
                                    rating: anime.averageScore ? `${anime.averageScore}%` : null,
                                }}
                            />
                        ))}
                    </motion.div>

                    <div className="flex justify-center gap-4">
                        <Button
                            variant="outline"
                            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                        >
                            Previous
                        </Button>
                        <div className="flex items-center font-medium">
                            Page {currentPage} of {totalPages}
                        </div>
                        <Button
                            variant="outline"
                            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                        >
                            Next
                        </Button>
                    </div>
                </>
            )}
        </div>
    );
};

export default Popular;
