
import { motion } from "framer-motion"
import { Skeleton } from "../components/ui/skeleton"
import { Card, CardContent } from "../components/ui/card"
import MediaCard from "../components/media-card"

interface MediaGridProps {
  items: any[]
  isLoading: boolean
  showRemoveButton?: boolean
  onRemove?: (id: string) => void
}

export default function MediaGrid({ items, isLoading, showRemoveButton = false, onRemove }: MediaGridProps) {


  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {Array(12)
          .fill(0)
          .map((_, i) => (
            <Card key={i} className="overflow-hidden">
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

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
      {items.map((item, index) => (
        <motion.div key={item.id ?? index} variants={item}>
          <MediaCard media={item} showRemoveButton={showRemoveButton} onRemove={onRemove} />
        </motion.div>
      ))}

    </div>
  )
}
