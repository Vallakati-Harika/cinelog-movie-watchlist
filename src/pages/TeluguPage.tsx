import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import Spinner from '../components/Spinner';
import { useDiscoverMovies } from '../hooks/useDiscoverMovies';
import type { Movie } from '../types';

export default function TeluguPage() {
  const { movies, loading, error } = useDiscoverMovies({ with_original_language: 'te', sort_by: 'popularity.desc' });
  const results = useMemo(() => movies, [movies]);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1>Telugu Movies</h1>
          <p>Explore Telugu cinema with the latest and popular titles.</p>
        </div>
        <Link to="/">
          <button type="button">Back to search</button>
        </Link>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <p style={{ color: 'red' }}>{error}</p>
      ) : results.length === 0 ? (
        <p>No Telugu movies found.</p>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
          {results.map((movie: Movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}
