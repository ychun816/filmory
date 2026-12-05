// Customized Types of Movie Data
export type Movie = {
  id: number;
  title: string;
  posterPath: string;
  releaseYear: string;
  runTime: number;
  overview: string;
  certification: string;
  voteAverage: number;
  genreIds: Array<number>;
};
