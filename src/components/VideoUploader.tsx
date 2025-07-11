import { useState, useEffect } from "react";

type VideoUploaderProps = {
    animeId: string;
};

interface AniListMedia {
    id: number;
    title: {
        romaji: string;
    };
}

export default function VideoUploader({ animeId }: VideoUploaderProps) {
    const [selectedAnimeId, setSelectedAnimeId] = useState<string | null>(animeId ?? null);
    const [animeTitle, setAnimeTitle] = useState<string | null>(null);
    const [episodeNumber, setEpisodeNumber] = useState<number | null>(null);
    const [video, setVideo] = useState<File | null>(null);
    const [uploadProgress, setUploadProgress] = useState<number>(0);
    const [uploading, setUploading] = useState<boolean>(false);

    // Search state
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [searchResults, setSearchResults] = useState<AniListMedia[]>([]);
    const [searchLoading, setSearchLoading] = useState<boolean>(false);
    const [searchError, setSearchError] = useState<string | null>(null);
    const [showDropdown, setShowDropdown] = useState<boolean>(false);

    // Fetch anime title by selectedAnimeId (for display)
    useEffect(() => {
        if (!selectedAnimeId) {
            setAnimeTitle(null);
            return;
        }

        fetch("https://animehubinsider.com/anilist-proxy.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                query: `
          query ($id: Int) {
            Media(id: $id, type: ANIME) {
              id
              title {
                romaji
              }
            }
          }
        `,
                variables: { id: parseInt(selectedAnimeId, 10) },
            }),
        })
            .then((res) => res.json())
            .then((data) => {
                const anime = data?.data?.Media;
                if (anime) setAnimeTitle(anime.title.romaji);
                else setAnimeTitle(null);
            })
            .catch((err) => {
                console.error("AniList fetch error:", err);
                setAnimeTitle(null);
            });
    }, [selectedAnimeId]);

    // Search anime by title
    useEffect(() => {
        if (searchTerm.length < 3) {
            setSearchResults([]);
            setShowDropdown(false);
            return;
        }

        setSearchLoading(true);
        setSearchError(null);

        fetch("https://animehubinsider.com/anilist-proxy.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                query: `
          query ($search: String) {
            Page(perPage: 10) {
              media(search: $search, type: ANIME) {
                id
                title {
                  romaji
                }
              }
            }
          }
        `,
                variables: { search: searchTerm },
            }),
        })
            .then((res) => res.json())
            .then((data) => {
                const media = data?.data?.Page?.media ?? [];
                setSearchResults(media);
                setShowDropdown(true);
            })
            .catch((err) => {
                console.error("AniList search error:", err);
                setSearchError("Failed to fetch search results");
                setSearchResults([]);
                setShowDropdown(false);
            })
            .finally(() => {
                setSearchLoading(false);
            });
    }, [searchTerm]);

    // Handle selecting an anime from dropdown
    const handleSelectAnime = (media: AniListMedia) => {
        setSelectedAnimeId(media.id.toString());
        setAnimeTitle(media.title.romaji);
        setSearchTerm(media.title.romaji);
        setShowDropdown(false);
    };

    const handleUpload = () => {
        if (!selectedAnimeId || !episodeNumber || !video) {
            alert("Please fill in all fields");
            return;
        }

        const chunkSize = 10 * 1024 * 1024; // 10MB
        const totalChunks = Math.ceil(video.size / chunkSize);
        let chunkIndex = 0;

        const uploadChunk = () => {
            const chunk = video.slice(
                chunkIndex * chunkSize,
                (chunkIndex + 1) * chunkSize
            );
            const formData = new FormData();
            formData.append("anime_id", selectedAnimeId);
            formData.append("episode_number", episodeNumber.toString());
            formData.append("video", chunk);
            formData.append("chunkIndex", chunkIndex.toString());
            formData.append("totalChunks", totalChunks.toString());
            formData.append("filename", video.name);

            const xhr = new XMLHttpRequest();
            xhr.open("POST", "https://animehubinsider.com/upload_video.php", true);

            xhr.upload.onprogress = (event) => {
                if (event.lengthComputable) {
                    const percentComplete = Math.round(
                        ((chunkIndex * chunkSize + event.loaded) / video.size) * 100
                    );
                    setUploadProgress(percentComplete);
                }
            };

            xhr.onloadstart = () => {
                setUploading(true);
                setUploadProgress(0);
            };

            xhr.onload = () => {
                if (xhr.status >= 200 && xhr.status < 300) {
                    chunkIndex++;
                    if (chunkIndex < totalChunks) {
                        uploadChunk();
                    } else {
                        setUploading(false);
                        alert("✅ Video uploaded successfully!");
                    }
                } else {
                    setUploading(false);
                    alert("❌ Upload failed: " + xhr.responseText);
                }
            };

            xhr.onerror = () => {
                setUploading(false);
                alert("❌ Error uploading file. Check console for details.");
            };

            xhr.send(formData);
        };

        uploadChunk();
    };

    return (
        <div className="p-4 border rounded-md max-w-lg relative">
            <h2 className="text-xl font-bold mb-4">Upload Episode Video</h2>

            {/* Anime Search Input */}
            <label className="block mb-1">Search Anime</label>
            <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setSelectedAnimeId(null); // reset animeId when typing new search
                    setAnimeTitle(null);
                }}
                className="border px-2 py-1 w-full mb-2"
                placeholder="Type anime name (min 3 chars)..."
                onFocus={() => searchResults.length > 0 && setShowDropdown(true)}
                onBlur={() => setTimeout(() => setShowDropdown(false), 200)} // delay to allow click
            />
            {searchLoading && <p className="text-sm text-gray-500 mb-2">Searching...</p>}
            {searchError && <p className="text-sm text-red-600 mb-2">{searchError}</p>}

            {/* Dropdown Search Results */}
            {showDropdown && searchResults.length > 0 && (
                <ul className="absolute z-10 bg-black text-white font-bold border rounded max-h-60 overflow-y-auto w-full mb-4">
                    {searchResults.map((media) => (
                        <li
                            key={media.id}
                            onClick={() => handleSelectAnime(media)}
                            className="px-3 py-2 hover:bg-blue-100 cursor-pointer"
                        >
                            {media.title.romaji}
                        </li>
                    ))}
                </ul>
            )}

            {/* Display selected anime title */}
            {animeTitle && (
                <p className="mb-4">
                    <strong>Selected Anime:</strong> {animeTitle}
                </p>
            )}

            <label className="block mb-1">Episode Number</label>
            <input
                type="number"
                value={episodeNumber ?? ""}
                onChange={(e) => setEpisodeNumber(Number(e.target.value))}
                className="border px-2 py-1 w-full mb-3"
                min={1}
            />

            <label className="block mb-1">Select Video</label>
            <input
                type="file"
                accept="video/*"
                onChange={(e) => setVideo(e.target.files?.[0] ?? null)}
                className="mb-4"
            />

            {uploading && (
                <div className="mb-4">
                    <p>Uploading... {uploadProgress}%</p>
                    <progress value={uploadProgress} max={100} className="w-full" />
                </div>
            )}

            <button
                onClick={handleUpload}
                disabled={uploading}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 w-full"
            >
                {uploading ? "Uploading..." : "Upload"}
            </button>
        </div>
    );
}
