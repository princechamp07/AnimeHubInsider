import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";
import MediaCard from "../components/media-card";
import { Helmet } from "react-helmet-async";

const ITEMS_PER_PAGE = 24;

const Ongoing = () => {
  const [ongoingSeries, setOngoingSeries] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchOngoingSeries = async (page: number) => {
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
                media(status: RELEASING, type: ANIME, sort: START_DATE_DESC) {
                  id
                  title {
                    romaji
                  }
                  coverImage {
                    large
                  }
                  averageScore
                  episodes
                  genres
                  nextAiringEpisode {
                    episode
                    timeUntilAiring
                  }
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

      // Filter out media that belongs to the "Ecchi" genre
      const filteredMedia = data.data.Page.media.filter((anime: any) =>
        !anime.genres.includes("Ecchi") && !anime.genres.includes("Hentai")
      );

      setOngoingSeries(filteredMedia);
      setTotalPages(data.data.Page.pageInfo.lastPage);
    } catch (err) {
      console.error("Failed to fetch ongoing series", err);
    } finally {
      setIsLoading(false);
    }
  };


  useEffect(() => {
    fetchOngoingSeries(currentPage);
  }, [currentPage]);

  const formatTime = (seconds: number) => {
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;

    return `${d}d ${h}h ${m}m ${s}s`;
  };

  return (
    <div className="min-h-screen container mx-auto px-4 py-8">
      <Helmet>
        <title>Ongoing Anime - Watch Online Free in HD | AnimeHubInsider</title>
        <meta
          name="description"
          content="Browse and watch ongoing anime series online for free in HD. Stream the latest episodes of currently airing anime on AnimeHubInsider."
        />
        <meta property="og:title" content="Ongoing Anime - Watch Online Free in HD | AnimeHubInsider" />
        <meta
          property="og:description"
          content="Browse and watch ongoing anime series online for free in HD. Stream the latest episodes of currently airing anime on AnimeHubInsider."
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://animehubinsider.com/ongoing" />
        <meta name="keywords" content="ongoing anime, currently airing anime, watch anime online, free anime streaming, anime episodes, anime series, AnimeHubInsider, HD anime, watch anime without ads" />
      </Helmet>
      <h1 className="text-4xl font-bold mb-6">Ongoing Anime</h1>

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
            {ongoingSeries.map((anime) => (
              <MediaCard
                key={anime.id}
                media={{
                  id: anime.id,
                  title: anime.title.romaji,
                  poster: anime.coverImage.large,
                  type: "TV",
                  badge: anime.nextAiringEpisode
                    ? `Ep ${anime.nextAiringEpisode.episode}: ${formatTime(anime.nextAiringEpisode.timeUntilAiring)}`
                    : `Ep ${anime.episodes || "?"}`,
                  rating: anime.averageScore ? (anime.averageScore / 10).toFixed(1) : null,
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

export default Ongoing;
