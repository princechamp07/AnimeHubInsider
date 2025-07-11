import React, { useState } from "react"
import { Link } from "react-router-dom"
import { motion } from "framer-motion"
import { Card, CardContent } from "../components/ui/card"
import { Button } from "../components/ui/button"
import { Badge } from "../components/ui/badge"
import { Heart, Star, Trash2 } from "lucide-react"
import { toggleFavorite, isFavorite } from "../lib/api"

// Slugify function to convert title to a SEO-friendly URL
const slugify = (text: unknown) =>
  typeof text === "string"
    ? text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    : ""

interface MediaCardProps {
  media: {
    id: string
    title: {
      romaji?: { romaji: string; english: string }
      [key: string]: any
    }
    poster: string
    type?: string
    badge?: string
    rating?: string | null
    year?: number
    isFavorite?: boolean
  }
  showRemoveButton?: boolean
  onRemove?: (id: string) => void
}

const MediaCard: React.FC<MediaCardProps> = ({ media, showRemoveButton, onRemove }) => {
  const [isFav, setIsFav] = useState(media.isFavorite || isFavorite(media.id))
  const [isHovered, setIsHovered] = useState(false)

  // Safely access romaji or fall back to english title
  const title = media.title?.romaji?.romaji ||
    media.title?.romaji?.english ||
    (typeof media.title === "string" ? media.title : "") ||
    "Unknown Title";

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    try {
      const newStatus = toggleFavorite({
        id: media.id,
        title: { romaji: title },  // Use the safe title
        coverImage: { large: media.poster },
      })
      setIsFav(newStatus)
    } catch (error) {
      console.error("Failed to toggle favorite:", error)
    }
  }

  const handleRemove = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (onRemove) {
      onRemove(media.id)
    }
  }

  return (
    <Link to={`/watch/${slugify(title)}/${media.id}`}>
      <motion.div
        whileHover={{ y: -5 }}
        transition={{ duration: 0.2 }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <Card className="overflow-hidden h-full">
          <div className="relative">
            <div className="aspect-[2/3] overflow-hidden">
              <img
                src={media.poster || "/placeholder.svg?height=450&width=300"}
                alt={title}
                className={`w-full h-full object-cover transition-transform duration-300 ${isHovered ? "scale-110" : "scale-100"}`}
              />
            </div>

            <div className="absolute top-2 right-2 flex flex-col gap-2">
              {showRemoveButton ? (
                <Button
                  variant="destructive"
                  size="icon"
                  className="h-8 w-8 rounded-full bg-black/70 hover:bg-red-600"
                  onClick={handleRemove}
                >
                  <Trash2 size={14} />
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="icon"
                  className={`h-8 w-8 rounded-full bg-black/70 border-none hover:bg-black/90 ${isFav ? "text-red-500" : "text-white"}`}
                  onClick={handleToggleFavorite}
                >
                  <Heart className={isFav ? "fill-current" : ""} size={14} />
                </Button>
              )}
            </div>

            {media.rating && (
              <div className="absolute top-2 left-2 flex items-center bg-black/70 text-white text-sm px-2 py-1 rounded-md">
                <Star className="text-yellow-500 mr-1" size={14} />
                <span>{media.rating}</span>
              </div>
            )}

            {media.badge && (
              <Badge className="absolute bottom-2 left-2" variant="secondary">
                {media.badge}
              </Badge>
            )}
          </div>

          <CardContent className="p-3">
            <h3 className="font-semibold line-clamp-1">{title}</h3>
            <p className="text-sm text-muted-foreground">{media.year ? media.year : media.type || ""}</p>
          </CardContent>
        </Card>
      </motion.div>
    </Link>
  )
}

export default MediaCard
