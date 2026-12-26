import { notFound } from "next/navigation";
import {
  getMovieDetail,
  getMovieImages,
  getImageUrl,
  TMDBMovie,
  getMovieCertification,
  getMovieCredits,
  TMDBCrew,
} from "@/lib/tmdb";
import Image from "next/image";
import GroupShineText from "../../../components/GroupShineText";
import DetailedCreditsSection from "../../../components/DetailedCreditsSection";
import MovieCommentForm from "../../../components/MovieCommentForm";
import movieReviews from "../../../data/movieReviews.json";

interface MoviePageProps {
  params: Promise<{
    movieId: string;
  }>;
}

export default async function MovieOverview({ params }: MoviePageProps) {
  const { movieId } = await params;

  // Check if Movie ID is valid
  const id = Number(movieId);
  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  let movie: TMDBMovie;
  let posterUrl: string | null;

  try {
    // Fetch Movie Detail and Images simultaneously
    const [movieData, images] = await Promise.all([getMovieDetail(id), getMovieImages(id)]);

    movie = movieData;

    // Find TW-zh poster (temp)
    const poster =
      images.posters.find((image) => image.iso_3166_1 === "TW" && image.iso_639_1 === "zh") ??
      images.posters.find((image) => image.iso_639_1 === "zh") ??
      images.posters[0];

    posterUrl = poster ? getImageUrl(poster.file_path, "w342") : null;
  } catch (error) {
    if (error instanceof Error && error.message === "MOVIE_NOT_FOUND") {
      notFound();
    }

    console.error(error);

    return (
      <div>
        <p>取得電影資料時發生錯誤，請稍後再試。</p>
      </div>
    );
  }

  const certification = await getMovieCertification(id, "US");
  const [movieData, images, credits] = await Promise.all([
    getMovieDetail(id),
    getMovieImages(id),
    getMovieCredits(id, "en-US"),
  ]);

  const crewGroups = credits.crew.reduce<Record<string, TMDBCrew[]>>((groups, person) => {
    if (!groups[person.department]) {
      groups[person.department] = [];
    }

    groups[person.department].push(person);

    return groups;
  }, {});

  const runtimeHours = Math.floor(movie.runtime / 60);
  const runtimeMinutes = movie.runtime % 60;
  const runtimeString = `${runtimeHours ? `${runtimeHours}h ` : ""}${runtimeMinutes}m`;

  const directors = credits.crew.filter((c) => c.job === "Director");
  const writers = credits.crew.filter((c) => c.job === "Writer");
  const mainCast = credits.cast.sort((a, b) => a.order - b.order).slice(0, 5); // Get top 5 casts

  return (
    <div className="wrap page-wrap" data-page="movie-detail">
      <div className="container">
        <section className="movie-data">
          <div className="imgbox poster">{posterUrl && <Image src={posterUrl} alt={movie.title} fill />}</div>
          <div className="info-contents font-elms-sans">
            <button type="button" className="btn btn-shape-pill btn-add-to-list">
              Watchlist
            </button>
            <div className="content-header">
              <div className="title-wrap">
                <h1 className="text-shine-group">
                  <GroupShineText />
                  <span className="text-shine master">{movie.title}</span>
                  <span className="text-shine clone t-blur"></span>
                </h1>
                <div className="movie-genres">
                  {movie.genres?.map((genre) => (
                    <div className="gerne-tag" key={genre.id}>
                      {genre.name}
                    </div>
                  ))}
                </div>
              </div>
              {/* Release Data */}
              <div className="release-data-group">
                {movie.release_date && (
                  <div className="col">
                    <div className="data-title">Release Year</div>
                    <div className="data-content">{movie.release_date}</div>
                  </div>
                )}

                {certification && (
                  <div className="col">
                    <div className="data-title">Certification</div>
                    <div className="data-content">{certification}</div>
                  </div>
                )}

                {movie.runtime && (
                  <div className="col">
                    <div className="data-title">Duration</div>
                    <div className="data-content">{runtimeString}</div>
                  </div>
                )}
                {movie.release_date && (
                  <div className="col">
                    <div className="data-title">Rating</div>
                    <div className="data-content">
                      <div className="like-rate">
                        <span className="average bold">4.5</span>/<span className="max-range">5</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <p className="movie-overview">{movie.overview}</p>
            <ul className="basic-credits">
              {directors.length > 0 && (
                <li className="credit-item">
                  <span className="credit-title">Director</span>
                  <span className="credit-contents">
                    {directors.map((dir) => (
                      <span className="content-item" key={dir.id}>
                        {dir.name}
                      </span>
                    ))}
                  </span>
                </li>
              )}
              {writers.length > 0 && (
                <li className="credit-item">
                  <span className="credit-title">Writers</span>
                  <span className="credit-contents">
                    {writers.map((w) => (
                      <span className="content-item" key={w.id}>
                        {w.name}
                      </span>
                    ))}
                  </span>
                </li>
              )}
              {mainCast.length > 0 && (
                <li className="credit-item">
                  <span className="credit-title">Stars</span>
                  <span className="credit-contents">
                    {mainCast.map((c) => (
                      <span className="content-item" key={c.id}>
                        {c.name}
                      </span>
                    ))}
                  </span>
                </li>
              )}
            </ul>
          </div>
        </section>
        <DetailedCreditsSection>
          {/* Cast */}
          <div className="credit-group" data-credit="Cast">
            <h2 className="group-title">Cast</h2>
            <table className="name-list">
              <thead>
                <tr>
                  <th>Cast Name</th>
                  <th>Character</th>
                </tr>
              </thead>
              <tbody>
                {credits.cast.map((person) => (
                  <tr className="list-item" key={person.credit_id}>
                    <th className="name">{person.name}</th>
                    <td className="attribute">{person.character}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Crew */}
          <div className="credit-group" data-credit="Crew">
            <h2 className="group-title">Crew</h2>
            {Object.entries(crewGroups).map(([department, people]) => (
              <div className="department" key={department}>
                <h3 className="t-primary dept-title">{department}</h3>
                <table className="name-list">
                  <thead>
                    <tr>
                      <th>Crew Name</th>
                      <th>Position</th>
                    </tr>
                  </thead>
                  <tbody>
                    {people?.map((person) => (
                      <tr className="list-item" key={person.credit_id}>
                        <th className="name">{person.name}</th>
                        <td className="attribute">{person.job}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </DetailedCreditsSection>
        <section className="movie-reviews">
          <div className="title-divide-line-group">
            <h2 className="title-target">
              <span className="t-primary shine-text-primary">User&nbsp;</span>
              <span className="shine-text-white">Reviews</span>
            </h2>
          </div>
          <MovieCommentForm></MovieCommentForm>
          <div className="reviews-items">
            {movieReviews.map((review) => (
              <div className="review-item" key={review.id}>
                <div className="review-content">
                  <h3 className="bold review-title">{review.title}</h3>
                  <div className="review-info-group">
                    <div className="user-title-group">
                      <div className="avatar-imgbox">
                        <Image
                          src={review.user_avatar_path}
                          alt={`${review.user_name} avatar`}
                          fill
                          sizes="(max-width: 768) 24px, 28px"
                        />
                      </div>
                      <div className="user-name">{review.user_name}</div>
                    </div>
                    <div className="like-rate">
                      <span className="bold average">{review.user_movie_rate}</span>/
                      <span className="max-range">5</span>
                    </div>
                  </div>
                  <p className="comment-text">{review.comment}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
