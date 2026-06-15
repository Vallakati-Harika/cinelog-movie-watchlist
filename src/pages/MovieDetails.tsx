import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import type { MovieDetails as MovieDetailsType } from '../types';
import { getMovieDetails } from '../services/tmdbApi';
import LoadingSpinner from '../components/LoadingSpinner';

export default function MovieDetails() {
  const params = useParams();
  const movieId = Number(params.id);
  const [movie, setMovie] = useState<MovieDetailsType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!movieId) {
      setMovie(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    getMovieDetails(movieId)
      .then((m) => setMovie(m))
      .finally(() => setLoading(false));
  }, [movieId]);

  if (loading) return <LoadingSpinner />;
  if (!movie) return <p>Movie not found.</p>;

  return (
    <div style={{ padding: 16 }}>
      <h2>{movie.title}</h2>
      <p>{movie.overview}</p>
      <p>Runtime: {movie.runtime} minutes</p>
      <p>Release date: {movie.release_date}</p>
      <p>Rating: {movie.vote_average}</p>
    </div>
  );
}
