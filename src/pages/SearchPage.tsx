import React, { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Input } from "../components/ui/input"
import { Button } from "../components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs"
import { SearchIcon } from "lucide-react"
import MediaGrid from "../components/media-grid"
import { searchMedia, fetchGenres } from "../lib/api"
import { useLocation, useNavigate } from "react-router-dom"
import { Helmet } from "react-helmet"

export default function SearchPage() {
    const location = useLocation()
    const navigate = useNavigate()

    const queryFromUrl = new URLSearchParams(location.search).get("query")
    const [searchQuery, setSearchQuery] = useState(queryFromUrl || "")
    const [searchResults, setSearchResults] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [activeTab, setActiveTab] = useState("all")
    const [genres, setGenres] = useState<any[]>([])

    const handleSearch = async (e?: React.FormEvent) => {
        if (e) e.preventDefault()
        if (!searchQuery.trim()) return

        const cacheKey = `searchCache:${searchQuery}:${activeTab}`
        const cachedData = localStorage.getItem(cacheKey)

        if (cachedData) {
            const parsed = JSON.parse(cachedData)
            const isFresh = Date.now() - parsed.timestamp < 24 * 60 * 60 * 1000 // 24 hours
            if (isFresh) {
                setSearchResults(parsed.results)
                return
            } else {
                localStorage.removeItem(cacheKey)
            }
        }

        setIsLoading(true)
        try {
            let results
            if (genres.some((genre) => genre.name.toLowerCase() === searchQuery.toLowerCase())) {
                results = await searchMedia(searchQuery, [], activeTab)
            } else {
                results = await searchMedia(searchQuery, [], activeTab)
            }
            setSearchResults(results)

            // Save to cache
            localStorage.setItem(
                cacheKey,
                JSON.stringify({ timestamp: Date.now(), results })
            )
        } catch (error) {
            console.error("Search failed:", error)
        } finally {
            setIsLoading(false)
        }
    }


    useEffect(() => {
        if (queryFromUrl) {
            handleSearch()
        }
    }, [queryFromUrl])

    useEffect(() => {
        if (searchQuery.trim()) {
            handleSearch()
        }
    }, [activeTab])

    // Fetch genres on mount
    useEffect(() => {
        const loadGenres = async () => {
            try {
                const data = await fetchGenres()
                setGenres(data)
            } catch (error) {
                console.error("Failed to load genres:", error)
            }
        }
        loadGenres()
    }, [])

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.05,
            },
        },
    }

    const updateQueryParam = (newQuery: string) => {
        navigate({
            pathname: location.pathname,
            search: `?query=${newQuery}`,
        })
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <Helmet>
                <title>Search Anime - Watch Online Free in HD | AnimeHubInsider</title>
                <meta
                    name="description"
                    content="Search and watch anime online for free in HD. Find your favorite anime titles, series, movies, and more on AnimeHubInsider."
                />
                <meta property="og:title" content="Search Anime - Watch Online Free in HD | AnimeHubInsider" />
                <meta
                    property="og:description"
                    content="Search and watch anime online for free in HD. Find your favorite anime titles, series, movies, and more on AnimeHubInsider."
                />
                <meta property="og:type" content="website" />
                <meta property="og:url" content="https://animehubinsider.com/search" />
                <meta name="keywords" content="search anime, anime search, watch anime online, free anime streaming, anime episodes, anime series, anime movies, AnimeHubInsider, HD anime, watch anime without ads" />
            </Helmet>
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                <h1 className="text-3xl font-bold mb-6">Search Anime</h1>

                <form onSubmit={handleSearch} className="mb-8">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <SearchIcon
                                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"
                                size={18}
                            />
                            <Input
                                type="text"
                                placeholder="Search for anime titles..."
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value)
                                    updateQueryParam(e.target.value)
                                }}
                                className="pl-10"
                            />
                        </div>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? "Searching..." : "Search"}
                        </Button>
                    </div>
                </form>

                <div className="flex flex-col md:flex-row justify-between gap-4 mb-6">
                    <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="w-full md:w-auto">
                        <TabsList>
                            <TabsTrigger value="all">All</TabsTrigger>
                            <TabsTrigger value="tv">TV Series</TabsTrigger>
                            <TabsTrigger value="movie">Movies</TabsTrigger>
                            <TabsTrigger value="ova">OVA/Special</TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>
            </motion.div>

            {searchResults.length > 0 ? (
                <motion.div variants={container} initial="hidden" animate="show">
                    <MediaGrid
                        items={searchResults.map((anime) => ({
                            id: anime.id,
                            title: anime.title.romaji,
                            poster: anime.coverImage.large,
                            type: anime.format || "TV",
                            badge: anime.episodes ? `${anime.episodes} eps` : "Ongoing",
                            rating: anime.averageScore ? (anime.averageScore / 10).toFixed(1) : null,
                            year: anime.seasonYear,
                        }))}
                        isLoading={isLoading}
                    />
                </motion.div>
            ) : (
                <div className="text-center py-12">
                    {searchQuery && !isLoading ? (
                        <div>
                            <h3 className="text-xl font-medium mb-2">No results found</h3>
                            <p className="text-muted-foreground">
                                Try adjusting your search or filter to find what you're looking for.
                            </p>
                        </div>
                    ) : !searchQuery ? (
                        <div>
                            <h3 className="text-xl font-medium mb-2">Start searching</h3>
                            <p className="text-muted-foreground">Enter a search term to find anime titles.</p>
                        </div>
                    ) : null}
                </div>
            )}
        </div>
    )
}
