const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_IMAGE_URL = "https://image.tmdb.org/t/p";

export interface TMDBMovie {
  id: number;
  title: string;
  poster_path: string | null;
  genres: TMDBGenre[];
  release_date: string;
  runtime: number;
  overview: string;
}

export interface TMDBGenre {
  id: number;
  name: string;
}

export interface TMDBReleaseDate {
  certification: string;
  release_date: string;
  type: number;
}

export interface TMDBReleaseCountry {
  iso_3166_1: string;
  release_dates: TMDBReleaseDate[];
}

export interface TMDBMovieReleaseDates {
  id: number;
  results: TMDBReleaseCountry[];
}

export interface TMDBMovieImage {
  aspect_ratio: number;
  height: number;
  iso_3166_1: string | null;
  iso_639_1: string | null;
  file_path: string;
  vote_average: number;
  vote_count: number;
}

export interface TMDBMovieImages {
  id: number;
  backdrops: TMDBMovieImage[];
  posters: TMDBMovieImage[];
  logos: TMDBMovieImage[];
}

// Movie Credits
export interface TMDBCast {
  id: number;
  name: string;
  original_name: string;
  character: string;
  profile_path: string | null;
  known_for_department: string;
  order: number;
  cast_id: number;
  credit_id: string;
}

export interface TMDBCrew {
  id: number;
  name: string;
  original_name: string;
  profile_path: string | null;
  known_for_department: string;
  department: string;
  job: string;
  credit_id: string;
}

export interface TMDBCredits {
  id: number;
  cast: TMDBCast[];
  crew: TMDBCrew[];
}

export interface SearchResultMovie extends TMDBMovie {
  posterUrl: string;
}

export function getImageUrl(path: string, size: string = "w500") {
  return `${TMDB_IMAGE_URL}/${size}${path}`;
}

export async function getMovieImages(movieId: number): Promise<TMDBMovieImages> {
  const apiKey = process.env.TMDB_API_KEY;

  if (!apiKey) {
    throw new Error("TMDB API configuration error.");
  }

  const params = new URLSearchParams({
    api_key: apiKey,
  });

  const response = await fetch(`${TMDB_BASE_URL}/movie/${movieId}/images?${params}`, { cache: "no-store" });

  if (response.status === 404) {
    throw new Error("MOVIE_NOT_FOUND");
  }

  if (!response.ok) {
    throw new Error("Failed to fetch Movie Images");
  }

  const data: TMDBMovieImages = await response.json();

  return data;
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
    language: "en-US",
    region: "US",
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

export async function getMovieDetail(movieId: number): Promise<TMDBMovie> {
  const apiKey = process.env.TMDB_API_KEY;

  if (!apiKey) {
    const message =
      process.env.NODE_ENV === "development"
        ? "Missing TMDB API Key. Please apply for your own TMDB API Key and configure it in .env.local. See README.md for setup instructions."
        : "TMDB API configuration error.";

    throw new Error(message);
  }

  const params = new URLSearchParams({
    api_key: apiKey,
    language: "en-US",
  });

  const response = await fetch(`${TMDB_BASE_URL}/movie/${movieId}?${params}`, { cache: "no-store" });
  // Expect URL Example: https://api.themoviedb.org/3/movie/1389765?language=en-US

  if (response.status === 404) {
    throw new Error("MOVIE_NOT_FOUND");
  }

  if (!response.ok) {
    throw new Error("TMDB_API_ERROR");
  }

  const data: TMDBMovie = await response.json();

  return data;
}

export async function getMovieCertification(movieId: number, region: string): Promise<string | null> {
  const apiKey = process.env.TMDB_API_KEY;

  if (!apiKey) {
    throw new Error("TMDB API configuration error.");
  }

  const params = new URLSearchParams({
    api_key: apiKey,
  });

  const response = await fetch(`${TMDB_BASE_URL}/movie/${movieId}/release_dates?${params}`, { cache: "no-store" });

  if (!response.ok) {
    throw new Error("Failed to fetch Movie Certification");
  }

  const data: TMDBMovieReleaseDates = await response.json();

  const country = data.results.find((item) => item.iso_3166_1 === region);

  if (!country) return null;

  // Prioritize obtaining a rating for general theatrical release
  const certification =
    country.release_dates.find((item) => item.type === 3 && item.certification) ??
    country.release_dates.find((item) => item.certification);

  return certification?.certification || null;
}

export async function getMovieCredits(movieId: number, language: string = "en-US"): Promise<TMDBCredits> {
  const apiKey = process.env.TMDB_API_KEY;

  if (!apiKey) {
    throw new Error("TMDB API configuration error.");
  }

  const params = new URLSearchParams({
    api_key: apiKey,
    language,
  });

  const response = await fetch(`${TMDB_BASE_URL}/movie/${movieId}/credits?${params}`, { cache: "no-store" });

  if (response.status === 404) {
    throw new Error("MOVIE_NOT_FOUND");
  }

  if (!response.ok) {
    throw new Error("Failed to fetch Movie Credits");
  }

  const data: TMDBCredits = await response.json();

  return data;
}

export async function searchMovies(query: string, page: number = 1): Promise<TMDBMovie[]> {
  const apiKey = process.env.TMDB_API_KEY;

  if (!apiKey) {
    const message =
      process.env.NODE_ENV === "development"
        ? "Missing TMDB API Key. Please apply for your own TMDB API Key and configure it in .env.local. See README.md for setup instructions."
        : "TMDB API configuration error.";

    throw new Error(message);
  }

  const params = new URLSearchParams({
    query,
    api_key: apiKey,
    language: "en-US",
    page: String(page),
  });

  const res = await fetch(`${TMDB_BASE_URL}/search/movie?${params}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    const error = await res.json();

    console.error("TMDB Search API Error:", {
      status: res.status,
      statusText: res.statusText,
      error,
    });

    throw new Error("Failed to search movies");
  }

  const data = await res.json();

  return data.results;
}
