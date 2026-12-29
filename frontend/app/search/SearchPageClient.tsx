"use client";

import { useState } from "react";
import { useRouter } from "next/navigation.js";
import { getImageUrl, SearchResultMovie, TMDBMovie } from "../../lib/tmdb";
import SearchForm from "./SearchForm";
import SearchResults from "./SearchResults";

interface SearchPageClientProps {
  initialMovies: SearchResultMovie[];
  initialQuery: string;
}

export default function SearchPageClient({ initialMovies, initialQuery }: SearchPageClientProps) {
  const router = useRouter();
  const [movies, setMovies] = useState<SearchResultMovie[]>(initialMovies);

  async function handleSearch(query: string) {
    const params = new URLSearchParams({
      query,
      page: "1",
    });

    const res = await fetch(`/api/search?${params}`);

    if (!res.ok) {
      throw new Error("Failed to search movies.");
    }

    const data: TMDBMovie[] = await res.json();
    const searchResults: SearchResultMovie[] = data
      .filter((movie): movie is TMDBMovie & { poster_path: string } => movie.poster_path !== null)
      .map((movie) => ({
        ...movie,
        posterUrl: getImageUrl(movie.poster_path, "w342"),
      }));

    setMovies(searchResults);

    router.push(`/search?language=en-US&query=${encodeURIComponent(query)}`);
  }

  return (
    <>
      <SearchForm initialQuery={initialQuery} onSearch={handleSearch} />
      <SearchResults movies={movies} />
    </>
  );
}
