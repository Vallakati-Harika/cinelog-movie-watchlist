import { useEffect, useState } from 'react';
import type { Movie } from '../types';
import { searchMovies } from '../utils/tmdb';

export function useMovieSearch(query: string) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!query.trim()) {
      setMovies([]);
      setError(null);
      setLoading(false);
      return;
    }

    let isActive = true;
    setLoading(true);
    setError(null);

    searchMovies(query)
      .then((response) => {
        if (isActive) {
          setMovies(response.results);
        }
      })
      .catch((err) => {
        if (isActive) {
          setError(String(err));
        }
      })
      .finally(() => {
        if (isActive) {
          setLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [query]);

  return { movies, loading, error };
}
