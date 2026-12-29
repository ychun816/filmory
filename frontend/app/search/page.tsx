import GroupShineText from "../../components/GroupShineText";
import { searchMovies, getImageUrl, TMDBMovie, SearchResultMovie } from "../../lib/tmdb";
import SearchPageClient from "./SearchPageClient";

interface SearchPageProps {
  searchParams: Promise<{
    query?: string;
    page?: string;
  }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = params.query ?? "";

  if (!query?.trim()) {
    return (
      <div className="wrap page-wrap" data-page="search-result">
        <div className="container">
          <div className="text-shine-group t-center font-messiri">
            <GroupShineText />
            <h1 className="text-shine master">Search Result</h1>
            <div className="text-shine clone t-blur"></div>
          </div>
          <div className="t-center null-note">Please enter a search term.</div>
        </div>
      </div>
    );
  }

  const searchResults: SearchResultMovie[] = (query ? await searchMovies(query, 1) : [])
    .filter((movie): movie is TMDBMovie & { poster_path: string } => movie.poster_path !== null)
    .map((movie) => ({
      ...movie,
      posterUrl: getImageUrl(movie.poster_path, "w342"),
    }));

  return (
    <div className="wrap page-wrap" data-page="search-result">
      <div className="container">
        <div className="text-shine-group t-center font-messiri">
          <GroupShineText />
          <h1 className="text-shine master">Search Result</h1>
          <div className="text-shine clone t-blur"></div>
        </div>
        <SearchPageClient initialMovies={searchResults} initialQuery={query} />
      </div>
    </div>
  );
}
