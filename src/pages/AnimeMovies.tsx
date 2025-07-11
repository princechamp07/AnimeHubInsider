import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import MediaCard from "../components/media-card";
import { Helmet } from "react-helmet-async";

const ITEMS_PER_PAGE = 24;

const AnimeMovies = () => {
    const [movies, setMovies] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const fetchMovies = async (page: number) => {
        setIsLoading(true);
        try {
            const res = await fetch("https://graphql.anilist.co", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    query: `
            query ($page: Int, $perPage: Int) {
              Page(page: $page, perPage: $perPage) {
                pageInfo {
                  total
                  lastPage
                }
                media(type: ANIME, format: MOVIE, sort: START_DATE_DESC) {
                  id
                  title {
                    romaji
                    english
                  }
                  coverImage {
                    large
                  }
                  averageScore
                  duration
                  seasonYear
                  genres
                }
              }
            }
          `,
                    variables: {
                        page,
                        perPage: ITEMS_PER_PAGE,
                    },
                }),
            });

            const data = await res.json();

            if (data.errors) {
                console.error("AniList API returned errors:", data.errors);
                return;
            }

            setMovies(data.data.Page.media);
            setTotalPages(data.data.Page.pageInfo.lastPage);
        } catch (err) {
            console.error("Failed to fetch movies", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchMovies(currentPage);
    }, [currentPage]);

    return (
        <div className="min-h-screen container mx-auto px-4 py-8">
            <Helmet>
                <title>Anime Movies - Watch Online Free in HD | AnimeHubInsider</title>
                <meta
                    name="description"
                    content="Browse and watch anime movies online for free in HD. Stream the latest and classic anime films on AnimeHubInsider."
                />
                <meta property="og:title" content="Anime Movies - Watch Online Free in HD | AnimeHubInsider" />
                <meta
                    property="og:description"
                    content="Browse and watch anime movies online for free in HD. Stream the latest and classic anime films on AnimeHubInsider."
                />
                <meta property="og:type" content="website" />
                <meta property="og:url" content="https://animehubinsider.com/movies" />
                <meta name="keywords" content="anime movies, watch anime movies, free anime movies, anime films, anime streaming, AnimeHubInsider, HD anime, watch anime without ads" />
            </Helmet>
            <h1 className="text-4xl font-bold mb-6">All Anime Movies</h1>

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
                        {movies.map((movie) => (
                            <MediaCard
                                key={movie.id}
                                media={{
                                    id: movie.id,
                                    title: movie.title.romaji || movie.title.english,
                                    poster: movie.coverImage.large,
                                    type: "Movie",
                                    badge: `${movie.duration || "?"} min`,
                                    rating: movie.averageScore ? (movie.averageScore / 10).toFixed(1) : null,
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

export default AnimeMovies;
