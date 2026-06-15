import type { ApiResponse, Movie, MovieDetails, Review } from '../types';

const BASE_URL = 'https://api.themoviedb.org/3';
const API_KEY = (import.meta as any).env.VITE_TMDB_API_KEY as string;

function buildUrl(path: string, params: Record<string, string | number | boolean> = {}) {
  const url = new URL(`${BASE_URL}${path}`);
  url.searchParams.set('api_key', API_KEY);

  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, String(value));
  });

  return url.toString();
}

function normalizeMovie(raw: any): Movie {
  return {
    id: raw.id,
    title: raw.title ?? '',
    overview: raw.overview ?? '',
    poster_path: raw.poster_path ?? '',
    release_date: raw.release_date ?? '',
    vote_average: raw.vote_average ?? 0,
    genre_ids: Array.isArray(raw.genre_ids) ? raw.genre_ids : [],
    original_language: raw.original_language ?? 'en',
  };
}

function normalizeMovieDetails(raw: any): MovieDetails {
  return {
    ...normalizeMovie(raw),
    genres: Array.isArray(raw.genres) ? raw.genres.map((genre: any) => ({ id: genre.id, name: genre.name ?? '' })) : [],
    runtime: raw.runtime ?? 0,
  };
}

async function tmdbFetch<T>(path: string, params: Record<string, string | number | boolean> = {}): Promise<T> {
  const response = await fetch(buildUrl(path, params));
  if (!response.ok) {
    throw new Error(`TMDB request failed: ${response.statusText}`);
  }
  return response.json() as Promise<T>;
}

export async function searchMovies(query: string): Promise<ApiResponse<Movie>> {
  const raw = await tmdbFetch<ApiResponse<Movie>>('/search/movie', { query, include_adult: false });
  return {
    results: (raw.results || []).map(normalizeMovie),
    total_pages: raw.total_pages,
    total_results: raw.total_results,
  };
}

export async function getMovieDetail(id: number): Promise<MovieDetails> {
  const raw = await tmdbFetch<any>(`/movie/${id}`, { append_to_response: 'videos,credits,reviews' });
  const details = normalizeMovieDetails(raw);

  // extract cast (limit to top 12)
  const cast = Array.isArray(raw.credits?.cast)
    ? raw.credits.cast.slice(0, 12).map((c: any) => ({ id: c.id, name: c.name ?? '', character: c.character ?? '', profile_path: c.profile_path ?? null }))
    : [];

  // extract reviews (limit to top 6)
  const reviews: Review[] = Array.isArray(raw.reviews?.results)
    ? raw.reviews.results.slice(0, 6).map((r: any) => ({
        id: r.id,
        author: r.author ?? 'Anonymous',
        content: r.content ?? '',
        rating: r.author_details?.rating ?? null,
        created_at: r.created_at ?? null,
        avatar_path: r.author_details?.avatar_path ?? null,
      }))
    : [];

  // pick a trailer video if available
  let trailer: { site: string; key: string } | null = null;
  if (raw.videos && Array.isArray(raw.videos.results)) {
    const trailerVideo = raw.videos.results.find((v: any) => v.type === 'Trailer' && v.site === 'YouTube') || raw.videos.results[0];
    if (trailerVideo) {
      trailer = { site: trailerVideo.site, key: trailerVideo.key };
    }
  }

  return { ...details, cast, reviews, trailer };
}

export async function discoverMovies(params: Record<string, string | number | boolean>): Promise<ApiResponse<Movie>> {
  const raw = await tmdbFetch<ApiResponse<Movie>>('/discover/movie', params);
  return {
    results: (raw.results || []).map(normalizeMovie),
    total_pages: raw.total_pages,
    total_results: raw.total_results,
  };
}

export async function getTrending(): Promise<ApiResponse<Movie>> {
  const raw = await tmdbFetch<ApiResponse<Movie>>('/trending/movie/week');
  return {
    results: (raw.results || []).map(normalizeMovie),
    total_pages: raw.total_pages,
    total_results: raw.total_results,
  };
}

export async function getTopRated(): Promise<ApiResponse<Movie>> {
  const raw = await tmdbFetch<ApiResponse<Movie>>('/movie/top_rated');
  return {
    results: (raw.results || []).map(normalizeMovie),
    total_pages: raw.total_pages,
    total_results: raw.total_results,
  };
}

export async function getMovieReviews(movieId: number): Promise<Review[]> {
  const raw = await tmdbFetch<any>(`/movie/${movieId}/reviews`);
  return Array.isArray(raw.results)
    ? raw.results.map((r: any) => ({
        id: r.id,
        author: r.author ?? 'Anonymous',
        content: r.content ?? '',
        rating: r.author_details?.rating ?? null,
        created_at: r.created_at ?? null,
        avatar_path: r.author_details?.avatar_path ?? null,
      }))
    : [];
}

export async function getPopularByLanguage(lang: string): Promise<ApiResponse<Movie>> {
  return discoverMovies({ with_original_language: lang, sort_by: 'popularity.desc' });
}
