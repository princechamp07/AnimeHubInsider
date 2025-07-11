
import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { ScrollArea, ScrollBar } from "../components/ui/scroll-area"
import { Skeleton } from "../components/ui/skeleton"
import { Card, CardContent } from "../components/ui/card"
import MediaCard from "../components/media-card"
import { fetchRelatedMedia } from "../lib/api"

interface RelatedMediaProps {
  mediaId: string
  type?: string
}

export default function RelatedMedia({ mediaId, type }: RelatedMediaProps) {
  const [relatedMedia, setRelatedMedia] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadRelatedMedia = async () => {
      try {
        setIsLoading(true)
        const data = await fetchRelatedMedia(mediaId, type)
        setRelatedMedia(data)
      } catch (error) {
        console.error("Failed to load related media:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadRelatedMedia()
  }, [mediaId, type])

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

  if (isLoading) {
    return (
      <div className="flex gap-6 overflow-hidden">
        {Array(6)
          .fill(0)
          .map((_, i) => (
            <Card key={i} className="overflow-hidden min-w-[200px] w-[200px]">
              <Skeleton className="h-[300px] w-full" />
              <CardContent className="p-4">
                <Skeleton className="h-4 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardContent>
            </Card>
          ))}
      </div>
    )
  }

  if (relatedMedia.length === 0) {
    return null
  }

  return (
    <ScrollArea>
      <motion.div variants={container} initial="hidden" animate="show" className="flex gap-6 pb-4">
        {relatedMedia.map((media) => (
          <motion.div key={media.id} variants={item} className="min-w-[200px] w-[200px]">
            <MediaCard media={media} />
          </motion.div>
        ))}
      </motion.div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  )
}
