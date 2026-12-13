// ====== MovieCard Data ======
// id            | INT
// title         | STRING
// posterPath    | STRING
// releaseYear   | STRING
// runTime       | NUMBER
// overview      | STRING
// certification | STRING
// voteAverage   | NUMBER

import Image from "next/image";
import type { Movie } from "../types/movie.js";

const genres = [
  {
    id: 28,
    name: "Action",
  },
  {
    id: 12,
    name: "Adventure",
  },
  {
    id: 16,
    name: "Animation",
  },
  {
    id: 35,
    name: "Comedy",
  },
  {
    id: 80,
    name: "Crime",
  },
  {
    id: 99,
    name: "Documentary",
  },
  {
    id: 18,
    name: "Drama",
  },
  {
    id: 10751,
    name: "Family",
  },
  {
    id: 14,
    name: "Fantasy",
  },
  {
    id: 36,
    name: "History",
  },
  {
    id: 27,
    name: "Horror",
  },
  {
    id: 10402,
    name: "Music",
  },
  {
    id: 9648,
    name: "Mystery",
  },
  {
    id: 10749,
    name: "Romance",
  },
  {
    id: 878,
    name: "Science Fiction",
  },
  {
    id: 10770,
    name: "TV Movie",
  },
  {
    id: 53,
    name: "Thriller",
  },
  {
    id: 10752,
    name: "War",
  },
  {
    id: 37,
    name: "Western",
  },
];

type MovieCardProps = {
  movie: Movie;
  maxZ: number;

  // Movie Status
  isTopCard: boolean;
  isFlipped: boolean;
  isDragging: boolean;
  zIndex: number;

  // Drag function
  startDrag: (x: number) => void;
  onDrag: (x: number) => void;
  endDrag: () => void;

  // Style
  cardTransform: string;
  dragSide: string;
};

export default function MovieCard({
  movie,
  isTopCard,
  startDrag,
  onDrag,
  isDragging,
  endDrag,
  zIndex,
  isFlipped,
  cardTransform,
  dragSide,
}: MovieCardProps) {
  const { id, title, posterPath, releaseYear, runTime, overview, certification, voteAverage, genreIds } = movie;

  return (
    <div
      className={`movie-card ${isDragging && isTopCard ? "dragging" : ""} ${isTopCard ? dragSide : ""}`}
      onPointerDown={(e) => isTopCard && startDrag(e.clientX)}
      onPointerMove={(e) => isDragging && onDrag(e.clientX)}
      onPointerUp={endDrag}
      onPointerLeave={endDrag}
      style={{
        transform: cardTransform,
        zIndex: zIndex,
      }}>
      <Image
        src={posterPath}
        alt={title}
        fill
        draggable={false}
        className="movie-img"
        sizes="(max-width: 412px) 240px, (max-width: 768px) 260px, (max-width: 1024px) 280px, 310px"
      />
      <div className={`movie-info-group font-elms-sans ${isFlipped && isTopCard ? "" : "is-hidden"}`}>
        <div className="data-wrap">
          <div className="movie-title font-messiri bold">{title}</div>
          <div className="num-group-wrapper">
            <div className="num-group">
              <span className="num-slot published-year">{releaseYear}</span>
              <span className="num-slot rating-age">{certification}</span>
              <span className="num-slot duration">{runTime}</span>
            </div>
            <div className="like-rate">
              <span className="average bold">{voteAverage}</span>/<span className="max-range">5</span>
            </div>
          </div>
          <div className="movie-genre-tags">
            {/** 假設要顯示多個類型標籤，則解開註解 */}
            {/* {genreIds.map((genreId) => (
              <div className="movie-genre-tag" key={genreId}>
                {genres.find((genre) => genre.id === genreId)?.name}
              </div>
            ))} */}
            {/** 礙於卡片篇幅，只取第一個類型標籤 */}
            <div className="movie-genre-tag">{genres.find((genre) => genre.id === genreIds[0])?.name}</div>
          </div>
          <p className="storyline">{overview}</p>
        </div>
      </div>
      <div className="decide-tools">
        <div className="icon pass">Pass</div>
        <div className="icon like">Like</div>
      </div>
    </div>
  );
}
