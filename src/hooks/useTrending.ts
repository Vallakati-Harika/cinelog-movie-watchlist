import { useEffect, useState } from 'react';
import type { Movie } from '../types';
import { getTrending, getTopRated } from '../utils/tmdb';

export function useTrending() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getTrending()
      .then((r) => { if (active) setMovies(r.results); })
      .catch((e) => { if (active) setError(String(e)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return { movies, loading, error };
}

export function useTopRated() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getTopRated()
      .then((r) => { if (active) setMovies(r.results); })
      .catch((e) => { if (active) setError(String(e)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return { movies, loading, error };
}
