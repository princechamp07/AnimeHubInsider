import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Card, CardContent } from "../components/ui/card"
import { fetchGenres } from "../lib/api"
import { Link } from "react-router-dom" // Use this if you're using React Router; else replace with <a>

export default function GenresPage() {
    const [genres, setGenres] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const loadGenres = async () => {
            try {
                setIsLoading(true)
                const data = await fetchGenres()
                setGenres(data)
            } catch (error) {
                console.error("Failed to load genres:", error)
            } finally {
                setIsLoading(false)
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

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 },
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-8"
            >
                <h1 className="text-3xl font-bold mb-2">Browse by Genre</h1>
                <p className="text-muted-foreground">Explore anime by your favorite genres</p>
            </motion.div>

            {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {Array(12)
                        .fill(0)
                        .map((_, i) => (
                            <Card key={i} className="h-[180px]">
                                <div className="h-full animate-pulse bg-muted" />
                            </Card>
                        ))}
                </div>
            ) : (
                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
                >
                    {genres.map((genre) => (
                        <motion.div key={genre.id} variants={item}>
                            <Link
                                to={`/search?query=${genre.name.toLowerCase()}`}
                                onClick={() => localStorage.setItem("selectedGenre", genre.name)}
                            >
                                <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 h-[180px] group">
                                    <div className="relative h-full">
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10 z-10 group-hover:from-black/90 transition-all duration-300" />
                                        <img
                                            src={`/placeholder.svg?height=180&width=300&text=${genre.name}`}
                                            alt={genre.name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                        <CardContent className="absolute inset-0 z-20 flex flex-col justify-end p-6">
                                            <h3 className="text-2xl font-bold text-white mb-1">{genre.name}</h3>
                                            <p className="text-white/80">{genre.count || 0} titles</p>
                                        </CardContent>
                                    </div>
                                </Card>
                            </Link>
                        </motion.div>
                    ))}
                </motion.div>
            )}
        </div>
    )
}
