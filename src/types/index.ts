export interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string;
  release_date: string;
  vote_average: number;
  genre_ids: number[];
  original_language: string;
}

export interface WatchlistItem extends Movie {
  watched: boolean;
  addedAt: string;
  progress: number; // 0–100
  lastWatchedAt: string | null;
}

export interface MovieDetails extends Movie {
  genres: { id: number; name: string }[];
  runtime: number;
  cast?: { id: number; name: string; character: string; profile_path?: string }[];
  reviews?: Review[];
  trailer?: { site: string; key: string } | null;
}

export interface Review {
  id: string;
  author: string;
  content: string;
  rating: number | null;
  created_at?: string;
  avatar_path?: string | null;
}

export interface UserReview {
  movieId: number;
  movieTitle: string;
  posterPath: string;
  author: string;
  content: string;
  rating: number;
  createdAt: string;
}

export interface ApiResponse<T> {
  results: T[];
  total_pages: number;
  total_results: number;
}

// Language map for watchlist tabs
export const LANGUAGES: Record<string, string> = {
  te: 'Telugu',
  hi: 'Hindi',
  en: 'English',
  ta: 'Tamil',
  ko: 'Korean',
  ja: 'Japanese',
  es: 'Spanish',
  fr: 'French',
  ml: 'Malayalam',
  kn: 'Kannada',
};

export const GENRE_MAP: Record<number, string> = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
};
