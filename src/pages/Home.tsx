import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Skeleton } from "../components/ui/skeleton";
import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";

import {
  fetchOngoingSeries,
  fetchLatestEpisodes,
  fetchPopularThisWeek,
  fetchAnimeMovies,
} from "../lib/api";
import MediaCard from "../components/media-card";

const Home = () => {
  const [ongoingSeries, setOngoingSeries] = useState<any[]>([]);
  const [latestEpisodes, setLatestEpisodes] = useState<any[]>([]);
  const [popularThisWeek, setPopularThisWeek] = useState<any[]>([]);
  const [animeMovies, setAnimeMovies] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const [ongoing, latest, popular, movies] = await Promise.all([
          fetchOngoingSeries(),
          fetchLatestEpisodes(),
          fetchPopularThisWeek(),
          fetchAnimeMovies(),
        ]);

        setOngoingSeries(ongoing);
        setLatestEpisodes(latest);
        setPopularThisWeek(popular);
        setAnimeMovies(movies);
      } catch (error) {
        console.error("Failed to load anime data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  const faqData = [
    {
      question: "What is AnimeHubInsider and how does it compare to ZoroTV, 9anime, and Gogoanime?",
      answer:
        "AnimeHubInsider is a free anime streaming platform offering high-quality anime episodes, movies, and series without ads or signups. It is a reliable alternative to popular sites like ZoroTV, 9anime, and Gogoanime, providing both subbed and dubbed anime with a smooth user experience.",
    },
    {
      question: "Can I watch anime online for free on AnimeHubInsider?",
      answer:
        "Yes, AnimeHubInsider lets you watch anime online free in HD quality. Enjoy free anime streaming without annoying ads or forced registrations, making it one of the best anime sites for anime online free.",
    },
    {
      question: "Does AnimeHubInsider have both subbed anime and dubbed anime?",
      answer:
        "Absolutely! AnimeHubInsider offers a wide selection of both subbed anime and dubbed anime episodes, including the latest anime releases, so you can watch your favorites in your preferred language.",
    },
    {
      question: "How often is the anime library updated?",
      answer:
        "Our anime series, movies, and episodes are updated daily with the latest anime titles to ensure you never miss new releases or popular shows trending on platforms like Crunchyroll and Funimation.",
    },
    {
      question: "Is AnimeHubInsider better than Animixplay, AniWatch, or Animepahe?",
      answer:
        "AnimeHubInsider combines the best features of Animixplay, AniWatch, and Animepahe by providing a clean, ad-free interface, high-definition streaming, and a wide catalog of anime episodes and movies. It’s designed for seamless free anime streaming.",
    },
    {
      question: "Can I watch anime on AnimeHubInsider without ads?",
      answer:
        "Yes! AnimeHubInsider prioritizes your viewing experience by offering watch anime without ads, so you can enjoy uninterrupted anime HD streaming anytime.",
    },
    {
      question: "What types of anime content are available?",
      answer:
        "You can watch anime episodes from various genres and formats including TV anime series, anime movies, and special episodes. Whether you want the latest anime or classics, AnimeHubInsider has you covered.",
    },
    {
      question: "Do I need to create an account to watch anime on AnimeHubInsider?",
      answer:
        "No registration is required. Just visit AnimeHubInsider and start streaming instantly—watch anime online free without any signup hassle.",
    },
  ];


  return (
    <div className="flex min-h-screen flex-col font-sans">

      {/* ✅ Telegram Banner */}
      <div className="bg-blue-600 text-white text-center py-3 px-4">
        <a
          href="https://t.me/Animehubinsider"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold hover:underline"
        >
          📢 Join our official Telegram group for updates!
        </a>
      </div>

      {/* ✅ SEO Helmet */}
      <Helmet>
        <title>Watch Anime Online Free | AnimeHubInsider (ZoroTV, 9anime, Gogoanime Alternatives)</title>
        <meta name="description" content="AnimeHubInsider lets you stream anime online for free in HD. Explore subbed and dubbed episodes like ZoroTV, 9anime, and Gogoanime. No ads, no signup!" />
        <meta property="og:title" content="AnimeHubInsider - Watch Anime Free in HD (ZoroTV Alternative)" />
        <meta property="og:description" content="Stream the latest subbed and dubbed anime episodes. Your best alternative to ZoroTV, 9anime, Gogoanime, and more. Updated daily!" />
        <meta property="og:image" content="/placeholder.jpg" />
        <meta name="keywords" content="zorotv, 9anime, gogoanime, aniwatch, animixplay, animepahe, watch anime online, free anime streaming, subbed anime, dubbed anime, anime episodes, anime movies, anime series, crunchyroll, funimation, anime hd, latest anime, best anime sites, anime online free, watch anime without ads" />
      </Helmet>



      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Hero Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <div className="relative rounded-lg overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/30 z-10" />
            <img
              src="/placeholder.jpg?height=500&width=1200&text=AniStream"
              alt="Featured anime"
              className="w-full h-[500px] object-cover"
            />
            <div className="absolute inset-0 z-20 flex flex-col justify-end p-8">
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Discover Amazing Anime</h1>
              <p className="text-xl text-white/90 mb-6 max-w-2xl">
                Explore our vast library of anime content. Find your favorites and discover new gems.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button size="lg" asChild>
                  <Link to="search">Explore Now</Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="bg-white/10 text-white border-white/20 hover:bg-white/20"
                  asChild
                >
                  <Link to="genres">Browse Genres</Link>
                </Button>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Ongoing Series Section */}
        <section className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold">Ongoing Series</h2>
            <Button variant="ghost" asChild>
              <Link to="/ongoing" className="flex items-center gap-1">
                View All <ChevronRight size={16} />
              </Link>
            </Button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {Array(6)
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
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6"
            >
              {ongoingSeries.map((anime) => (
                <motion.div key={anime.id} variants={item}>
                  <MediaCard
                    media={{
                      id: anime.id,
                      title: anime.title.romaji,
                      poster: anime.coverImage.large,
                      type: "TV",
                      badge: anime.nextAiringEpisode
                        ? `Ep ${anime.nextAiringEpisode.episode}`
                        : `Ep ${anime.episodes || "?"}`,
                      rating: anime.averageScore ? (anime.averageScore / 10).toFixed(1) : null,
                    }}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}
        </section>

        {/* Latest Episodes Section */}
        <section className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold">Latest Episodes</h2>
            <Button variant="ghost" asChild>
              <Link to="/latest" className="flex items-center gap-1">
                View All <ChevronRight size={16} />
              </Link>
            </Button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {Array(8)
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
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6"
            >
              {latestEpisodes.map((anime) => (
                <motion.div key={anime.id} variants={item}>
                  <MediaCard
                    media={{
                      id: anime.id,
                      title: anime.title.romaji,
                      poster: anime.coverImage.large,
                      type: "TV",
                      badge: anime.episodes ? `${anime.episodes} eps` : "Ongoing",
                      rating: anime.averageScore ? (anime.averageScore / 10).toFixed(1) : null,
                      year: anime.seasonYear,
                    }}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}
        </section>

        {/* Popular This Week Section */}
        <section className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold">Popular This Week</h2>
            <Button variant="ghost" asChild>
              <Link to="/popular" className="flex items-center gap-1">
                View All <ChevronRight size={16} />
              </Link>
            </Button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {Array(8)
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
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6"
            >
              {popularThisWeek.map((anime) => (
                <motion.div key={anime.id} variants={item}>
                  <MediaCard
                    media={{
                      id: anime.id,
                      title: anime.title.romaji,
                      poster: anime.coverImage.large,
                      type: "TV",
                      badge: anime.episodes ? `${anime.episodes} eps` : "Ongoing",
                      rating: anime.averageScore ? (anime.averageScore / 10).toFixed(1) : null,
                      year: anime.seasonYear,
                    }}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}
        </section>

        {/* Anime Movies Section */}
        <section>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold">Anime Movies</h2>
            <Button variant="ghost" asChild>
              <Link to="/movies" className="flex items-center gap-1">
                View All <ChevronRight size={16} />
              </Link>
            </Button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {Array(8)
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
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6"
            >
              {animeMovies.map((anime) => (
                <motion.div key={anime.id} variants={item}>
                  <MediaCard
                    media={{
                      id: anime.id,
                      title: anime.title.romaji,
                      poster: anime.coverImage.large,
                      type: "Movie",
                      badge: "Movie",
                      rating: anime.averageScore ? (anime.averageScore / 10).toFixed(1) : null,
                      year: anime.seasonYear,
                    }}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}
        </section>
        {/* FAQ Section */}
        <section className="mt-16 mb-12">
          <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-gray-100">
            Frequently Asked Questions (FAQ)
          </h2>
          <div className="space-y-4 max-w-4xl mx-auto">
            {faqData.map(({ question, answer }, index) => (
              <details
                key={index}
                className="border border-gray-300 dark:border-gray-700 rounded-md p-4 bg-gray-50 dark:bg-gray-900"
                open={index === 0}
              >
                <summary className="cursor-pointer text-lg font-semibold text-gray-900 dark:text-gray-100">
                  {question}
                </summary>
                <p className="mt-2 text-gray-700 dark:text-gray-300">{answer}</p>
              </details>
            ))}
          </div>
        </section>

      </main>
    </div>
  );
};

export default Home;
