"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { SearchResultMovie } from "../../lib/tmdb";

interface SearchResultsProps {
  movies: SearchResultMovie[];
}

export default function SearchResults({ movies }: SearchResultsProps) {
  const [isList, setIsList] = useState(true);

  function switchLayout(layout: boolean) {
    setIsList(layout);
  }

  return (
    <div className="movie-result">
      <div className="result-display-ui">
        <div className="result-count">
          <span className="count-range">1 - 20 of </span>
          <span className="total-result">{movies.length} results</span>
        </div>
        <div className="layout-switch-btns">
          <button
            className={`layout-btn list ${isList ? "active" : ""}`}
            onClick={() => switchLayout(true)}
            aria-label="List layout"
            aria-pressed={isList}></button>
          <button
            className={`layout-btn grid ${!isList ? "active" : ""}`}
            onClick={() => switchLayout(false)}
            aria-label="Grid layout"
            aria-pressed={!isList}></button>
        </div>
      </div>
      <div className={`movie-layout ${isList ? "list" : "grid"}`}>
        {movies.map((movie) => (
          <Link className="movie-item font-elms-sans" href={`/movies/${movie.id}`} key={movie.id}>
            <div className="movie-imgbox">
              <Image
                src={movie.posterUrl || "/images/default-image.jpg"}
                alt={`${movie.title} movie poster`}
                fill
                sizes="
                        (max-width: 412px) calc((100vw - 18px) / 2.5),
                        (max-width: 640px) calc((100vw - 35px) / 3.5),
                        (max-width: 768px) calc((100vw - 59.2px) / 4.7),
                        (max-width: 1024px) calc((100vw - 75.2px) / 5.7),
                        (max-width: 1280px) calc((100vw - 102.6px) / 6.7),
                        calc((100vw - 134px) / 7.7)
                      "
              />
              <div className="neon-glass-blur">
                <button className="btn-shape-pill add-to-list-btn">Watchlist</button>
              </div>
            </div>
            <div className="movie-info">
              <div className="like-rate">
                <span className="average bold">4.7</span>/<span className="max-range">5</span>
              </div>
              <h3 className="font-elms-sans movie-title">{movie.title}</h3>
              {isList && <p className="movie-overview">{movie.overview}</p>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
