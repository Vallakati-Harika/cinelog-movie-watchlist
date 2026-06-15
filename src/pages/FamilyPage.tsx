import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import Spinner from '../components/Spinner';
import { useDiscoverMovies } from '../hooks/useDiscoverMovies';
import type { Movie } from '../types';

// TMDB genre id for Family: 10751
export default function FamilyPage() {
  const { movies, loading, error } = useDiscoverMovies({ with_genres: 10751, sort_by: 'popularity.desc' });
  const results = useMemo(() => movies, [movies]);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1>Family Movies</h1>
          <p>Explore family-friendly movies for everyone.</p>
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
        <p>No family movies found.</p>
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
