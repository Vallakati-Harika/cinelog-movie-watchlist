import type { Movie, MovieDetails } from '../types';

const BASE = 'https://api.themoviedb.org/3';
const KEY = (import.meta as any).env?.VITE_TMDB_API_KEY;

async function fetchJson(path: string, params: Record<string, any> = {}) {
  const url = new URL(BASE + path);
  url.searchParams.set('api_key', KEY || '');
  Object.entries(params).forEach(([k, v]) => v != null && url.searchParams.set(k, String(v)));
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error('TMDB request failed');
  return res.json();
}

export async function searchMovies(query: string): Promise<Movie[]> {
  if (!query) return [];
  const data = await fetchJson('/search/movie', { query });
  return (data.results || []) as Movie[];
}

export async function getMovieDetails(id: number): Promise<MovieDetails> {
  const data = await fetchJson(`/movie/${id}`);
  return data as MovieDetails;
}
