"use client";

import { useState } from "react";

export default function MovieCommentForm() {
  const [currentRate, setCurrentRate] = useState(0);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const comment = formData.get("movieComment")?.toString().trim();

    const review = {
      rating: currentRate,
      comment,
    };

    console.log(review);
  };

  return (
    <div className="comment-form-block font-elms-sans">
      <div className="average-rate">
        <div className="like-rate">
          <span className="average bold">4.7</span>/<span className="max-range">5</span>
        </div>
        <p className="comment-people-count">
          <span className="count">1205</span> User Reviews
        </p>
      </div>
      <form onSubmit={handleSubmit}>
        <h2 className="form-title font-messiri">Comment and Rate</h2>
        <p className="call-to-action">Share your thoughts and feelings to the world.</p>
        <label htmlFor="likeRateRange">Your Rating:</label>
        <input
          type="range"
          id="likeRateRange"
          min={0}
          max={5}
          value={currentRate}
          onChange={(e) => setCurrentRate(Number(e.target.value))}
        />
        <div className="like-rate-proxy">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              className={`rate-heart ${i < currentRate ? "filled" : ""}`}
              key={i}
              onClick={() => setCurrentRate(i + 1)}></div>
          ))}
          <span className="current-rate">{currentRate} / 5</span>
        </div>
        <label htmlFor="movieComment">Your Comment:</label>
        <textarea name="movieComment" id="movieComment" minLength={5} maxLength={1000}></textarea>
        <button type="submit" className="btn cta-btn fill-white">
          Submit
        </button>
      </form>
    </div>
  );
}
