import { useEffect, useState } from "react";
import { Helmet } from "react-helmet";
import { motion } from "framer-motion";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import MediaCard from "../components/media-card";

const ITEMS_PER_PAGE = 24;

const Latest = () => {
    const [latestAnime, setLatestAnime] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        const fetchLatestAnime = async () => {
            try {
                setIsLoading(true);
                const res = await fetch("https://graphql.anilist.co", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        query: `
                            query {
                                Page(perPage: 100) {
                                    media(type: ANIME, sort: START_DATE_DESC) {
                                        id
                                        title {
                                            romaji
                                            english
                                        }
                                        coverImage {
                                            large
                                        }
                                        averageScore
                                        episodes
                                        format
                                        seasonYear
                                    }
                                }
                            }
                        `,
                    }),
                });

                const data = await res.json();

                if (data.errors) {
                    console.error("AniList API returned errors:", data.errors);
                    return;
                }

                setLatestAnime(data.data.Page.media);
            } catch (err) {
                console.error("Failed to fetch latest anime", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchLatestAnime();
    }, []);

    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const currentAnimes = latestAnime.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    const totalPages = Math.ceil(latestAnime.length / ITEMS_PER_PAGE);

    return (
        <div className="min-h-screen container mx-auto px-4 py-8">
            <Helmet>
                <title>Watch Latest Anime Episodes Online | New Anime Releases</title>
                <meta
                    name="description"
                    content="Stream the latest anime episodes online in high quality. Discover trending anime shows, new releases, and watch now!"
                />
                <meta
                    name="keywords"
                    content="latest anime, new anime episodes, watch anime online, trending anime 2025, high quality anime streaming"
                />
            </Helmet>

            <h1 className="text-4xl font-bold mb-6">Latest Anime Episodes – New Releases</h1>

            {isLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                    {Array(12).fill(0).map((_, i) => (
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
                                    title: anime.title.romaji || anime.title.english,
                                    poster: anime.coverImage.large,
                                    type: anime.format || "TV",
                                    badge: `Ep ${anime.episodes || "?"}`,
                                    rating: anime.averageScore ? (anime.averageScore / 10).toFixed(1) : null,
                                }}
                            />
                        ))}
                    </motion.div>

                    <div className="flex justify-center gap-4 mt-4">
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

export default Latest;
