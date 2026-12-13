// Homepage
import HomeClient from "./HomeClient";
import { getWeeklyMovies, getImageUrl, TMDBMovie } from "@/lib/tmdb";

export default async function Home() {
  const movies = await getWeeklyMovies();

  // 整理成前端需要的資料
  const weeklyMovies = movies
    .filter((movie): movie is TMDBMovie & { poster_path: string } => movie.poster_path !== null)
    .map((movie) => ({
      id: movie.id,
      title: movie.title,
      posterUrl: getImageUrl(movie.poster_path, "w342"),
    }));

  return <HomeClient weeklyMovies={weeklyMovies} />;
}
