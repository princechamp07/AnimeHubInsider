import { isAdmin } from "../utils/auth"
import VideoUploader from "./VideoUploader"
import UploadedList from "./UploadedList"

export default function AdminPanel({ animeId }: { animeId: string }) {
    if (!isAdmin()) return <p>Access Denied</p>

    return (
        <div className="space-y-4">
            <VideoUploader animeId={animeId} />
            <UploadedList animeId={Number(animeId)} />

        </div>
    )
}
