import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Button } from "../components/ui/button"
import { Trash2 } from "lucide-react"
import MediaGrid from "../components/media-grid"
import { getFavorites, clearFavorites } from "../lib/api"

export default function FavoritesPage() {
    const [favorites, setFavorites] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const loadFavorites = () => {
            try {
                setIsLoading(true)
                const data = getFavorites()
                setFavorites(
                    data.map((fav: any) => ({
                        id: fav.id,
                        title: fav.title,
                        poster: fav.cover,
                        type: "Anime",
                        isFavorite: true,
                    })),
                )
            } catch (error) {
                console.error("Failed to load favorites:", error)
            } finally {
                setIsLoading(false)
            }
        }

        loadFavorites()
    }, [])

    const handleRemoveFavorite = (id: string) => {
        const currentFavorites = getFavorites()
        const updatedFavorites = currentFavorites.filter((fav: any) => fav.id !== id)
        localStorage.setItem("favorites", JSON.stringify(updatedFavorites))

        setFavorites(
            updatedFavorites.map((fav: any) => ({
                id: fav.id,
                title: fav.title,
                poster: fav.cover,
                type: "Anime",
                isFavorite: true,
            })),
        )
    }

    const handleClearFavorites = () => {
        clearFavorites()
        setFavorites([])
    }

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.05,
            },
        },
    }

    console.log(favorites)

    return (
        <div className="container mx-auto px-4 py-8">
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold">My Favorites</h1>
                    {favorites.length > 0 && (
                        <Button variant="outline" className="gap-2" onClick={handleClearFavorites}>
                            <Trash2 size={16} /> Clear All
                        </Button>
                    )}
                </div>
            </motion.div>

            {favorites.length > 0 ? (
                <motion.div variants={container} initial="hidden" animate="show">
                    <MediaGrid items={favorites} isLoading={isLoading} onRemove={handleRemoveFavorite} showRemoveButton />
                </motion.div>
            ) : (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="text-center py-16"
                >
                    <h3 className="text-xl font-medium mb-2">No favorites yet</h3>
                    <p className="text-muted-foreground mb-6">Start adding your favorite anime to see it here.</p>
                    <Button asChild>
                        <a href="/">Browse Anime</a>
                    </Button>
                </motion.div>
            )}
        </div>
    )
}
