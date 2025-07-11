import { useEffect, useState } from "react";

interface UploadedVideo {
    id: number;
    anime_id: number;
    episode_number: number;
    video_url: string;
    uploaded_at: string;
    // Add language here
    language: string;
}


export default function UploadedList({ animeId }: { animeId?: number }) {
    const [videos, setVideos] = useState<UploadedVideo[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const fetchVideos = () => {
        setLoading(true);
        setError(null);

        const url = animeId
            ? `https://animehubinsider.com/get_uploaded_videos.php?anime_id=${animeId}`
            : `https://animehubinsider.com/get_uploaded_videos.php`;

        fetch(url)
            .then((res) => res.json())
            .then((data) => {
                console.log("Fetched videos data:", data);
                // Adjust this depending on the actual API response structure
                if (Array.isArray(data)) {
                    setVideos(data);
                } else if (Array.isArray(data.videos)) {
                    setVideos(data.videos);
                } else if (Array.isArray(data.data)) {
                    setVideos(data.data);
                } else {
                    setVideos([]);
                    setError("Unexpected data format received from server.");
                    console.error("Fetched data is not an array:", data);
                }
            })
            .catch((err) => {
                console.error("Failed to load uploaded videos:", err);
                setError("Failed to load uploaded videos.");
                setVideos([]);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchVideos();
    }, [animeId]);

    const handleDelete = async (anime_id: number, episode_number: number, language: string) => {
        if (!confirm(`Delete episode ${episode_number}?`)) return;

        try {
            const res = await fetch(`https://animehubinsider.com/delete_video.php`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ anime_id, episode_number, language }),
            });

            const data = await res.json();

            if (data.success) {
                alert("✅ Video deleted successfully");
                setVideos((prev) =>
                    prev.filter(
                        (v) =>
                            !(
                                v.anime_id === anime_id &&
                                v.episode_number === episode_number &&
                                v.language === language
                            )
                    )
                );
            } else {
                alert("❌ Failed to delete video: " + data.error);
            }
        } catch (err) {
            console.error("Delete error:", err);
            alert("❌ An error occurred while deleting the video.");
        }
    };


    return (
        <div>
            <h3 className="text-xl font-bold my-4">Uploaded Videos</h3>

            {loading && <p>Loading videos...</p>}

            {error && <p className="text-red-600">{error}</p>}

            {!loading && !error && videos.length === 0 && <p>No videos found.</p>}

            {!loading && Array.isArray(videos) && videos.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {videos.map((v) => (
                        <div key={v.id} className="border p-3 rounded relative">
                            <button
                                onClick={() => handleDelete(v.anime_id, v.episode_number, v.language)}
                                className="absolute top-2 right-2 text-red-600 hover:underline text-sm"
                            >
                                Delete
                            </button>


                            <p>Anime ID: {v.anime_id}</p>
                            <p>Episode: {v.episode_number}</p>
                            <video width="100%" controls src={v.video_url} />
                            <p className="text-xs text-gray-500 mt-1">Uploaded: {v.uploaded_at}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
