import { useEffect, useState } from 'react';
import type { MovieDetails } from '../types';
import { getMovieDetail } from '../utils/tmdb';

export function useMovieDetail(movieId: number | null) {
  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!movieId) {
      setMovie(null);
      setError(null);
      setLoading(false);
      return;
    }

    let isActive = true;
    setLoading(true);
    setError(null);

    getMovieDetail(movieId)
      .then((value) => {
        if (isActive) {
          setMovie(value);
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
  }, [movieId]);

  return { movie, loading, error };
}
