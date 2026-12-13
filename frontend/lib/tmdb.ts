const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_IMAGE_URL = "https://image.tmdb.org/t/p";

export interface TMDBMovie {
  id: number;
  title: string;
  poster_path: string | null;
}

export function getImageUrl(path: string, size: string = "w500") {
  return `${TMDB_IMAGE_URL}/${size}${path}`;
}

export async function getWeeklyMovies(): Promise<TMDBMovie[]> {
  const apiKey = process.env.TMDB_API_KEY;

  if (!apiKey) {
    const message =
      process.env.NODE_ENV === "development"
        ? "Missing TMDB API Key. Please apply for your own TMDB API Key and configure it in .env.local. See README.md for setup instructions."
        : "TMDB API configuration error.";

    throw new Error(message);
  }

  // Get Monday and Sunday this week
  const today = new Date();
  const day = today.getDay();

  const monday = new Date(today);
  monday.setDate(today.getDate() - (day === 0 ? 6 : day - 1));

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  // Format Date YYYY-MM-DD（local time-zone）
  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const params = new URLSearchParams({
    api_key: apiKey,
    language: "zh-TW",
    region: "TW",
    with_release_type: "2|3",
    "release_date.gte": formatDate(monday),
    "release_date.lte": formatDate(sunday),
    sort_by: "release_date.asc",
    page: "1",
  });

  const response = await fetch(`${TMDB_BASE_URL}/discover/movie?${params}`, { cache: "no-store" });

  if (!response.ok) {
    throw new Error("Failed to fetch weekly movies");
  }

  const data: { results: TMDBMovie[] } = await response.json();

  return data.results;
}
