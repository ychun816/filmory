import { NextRequest, NextResponse } from "next/server";
import { searchMovies } from "../../../lib/tmdb";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("query") || "";
  const page = Number(request.nextUrl.searchParams.get("page")) || 1;

  if (!query.trim()) {
    return NextResponse.json({ message: "Search query is required." }, { status: 400 });
  }

  try {
    const movies = await searchMovies(query, page);

    return NextResponse.json(movies);
  } catch (error) {
    console.error("Movie Search Error:", error);

    return NextResponse.json({ message: "Failed to search movies." }, { status: 500 });
  }
}
