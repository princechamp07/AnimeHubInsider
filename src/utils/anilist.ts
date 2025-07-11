// utils/anilist.ts

const API_URL = "https://animehubinsider.com/anilist-proxy.php";

export async function fetchFromAniList(query: string, variables?: any) {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ query, variables }),
    });

    if (!response.ok) {
      throw new Error(`AniList API responded with status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("AniList fetch error:", error);
    throw error;
  }
}
