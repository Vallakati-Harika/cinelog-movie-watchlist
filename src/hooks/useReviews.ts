import { useEffect, useState } from 'react';
import type { Review } from '../types';
import { getMovieReviews } from '../utils/tmdb';

export function useReviews(movieId: number | null) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!movieId) {
      setReviews([]);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    getMovieReviews(movieId)
      .then((r) => { if (active) setReviews(r); })
      .catch((e) => { if (active) setError(String(e)); })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [movieId]);

  return { reviews, loading, error };
}
