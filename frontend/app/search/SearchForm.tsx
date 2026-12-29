"use client";

import { useState } from "react";

interface SearchFormProps {
  initialQuery: string;
  onSearch: (query: string) => void;
}

export default function SearchForm({ initialQuery, onSearch }: SearchFormProps) {
  const [searchString, setSearchString] = useState(initialQuery);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const query = searchString.trim();

    if (!query) return;

    onSearch(query);
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="input-group">
        <input
          id="resultPageSearch"
          type="text"
          placeholder="Search by movie title"
          value={searchString}
          onChange={(e) => setSearchString(e.currentTarget.value)}
        />
        <button type="submit" className="btn filled-primary stroke-white btn-search">
          Search
        </button>
      </div>
    </form>
  );
}
