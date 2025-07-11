import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import MediaCard from "../components/media-card";

const ITEMS_PER_PAGE = 24;

const AllAnime = () => {
    const [animeList, setAnimeList] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const fetchAniListId = async (title: string) => {
        try {
            const query = `
              query ($search: String) {
                Media(search: $search, type: ANIME) {
                  id
                }
              }
            `;
            const response = await fetch("https://animehubinsider.com/anilist-proxy.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ query, variables: { search: title } }),
            });
            const result = await response.json();
            return result?.data?.Media?.id ?? null;
        } catch {
            return null;
        }
    };

    const fetchAnimeWithAniListIDs = async (page: number) => {
        setIsLoading(true);
        try {
            const res = await fetch(`https://animehubinsider.com/proxy.php?endpoint=new&page=${page}`);
            if (!res.ok) throw new Error("Failed to fetch");

            const animeData = await res.json();
            const slicedData = animeData.slice(0, ITEMS_PER_PAGE); // Ensure only 24 per page

            const enrichedData = await Promise.all(
                slicedData.map(async (anime: any) => {
                    const anilist_id = await fetchAniListId(anime.title);
                    return { ...anime, anilist_id };
                })
            );

            setAnimeList(enrichedData);
            setHasMore(animeData.length >= ITEMS_PER_PAGE);
        } catch (err) {
            console.error("Error:", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAnimeWithAniListIDs(currentPage);
    }, [currentPage]);

    return (
        <div className="min-h-screen container mx-auto px-4 py-8">
            <h1 className="text-4xl font-bold mb-6">All Anime (Page {currentPage})</h1>

            {isLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                    {Array(ITEMS_PER_PAGE).fill(0).map((_, i) => (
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
                        {animeList.map((anime) => (
                            <MediaCard
                                key={anime.anilist_id || anime.title}
                                media={{
                                    id: anime.anilist_id,
                                    title: anime.title,
                                    poster: anime.thumbnail_url,
                                    type: anime.type || "TV",
                                    badge: `Ep ${anime.episodes || "?"}`,
                                    rating: anime.rating || null,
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
                            Page {currentPage}
                        </div>
                        <Button
                            variant="outline"
                            onClick={() => setCurrentPage((prev) => prev + 1)}
                            disabled={!hasMore}
                        >
                            Next
                        </Button>
                    </div>
                </>
            )}
        </div>
    );
};

export default AllAnime;
