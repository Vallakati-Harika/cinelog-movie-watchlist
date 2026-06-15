import { useEffect, useState } from 'react';
import type { Movie } from '../types';
import { discoverMovies } from '../utils/tmdb';

export function useDiscoverMovies(params: Record<string, string | number | boolean> | null) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!params) {
      setMovies([]);
      setLoading(false);
      setError(null);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    discoverMovies(params)
      .then((r) => {
        if (active) setMovies(r.results);
      })
      .catch((err) => {
        if (active) setError(String(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [JSON.stringify(params)]);

  return { movies, loading, error };
}
