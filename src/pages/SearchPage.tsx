import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import MovieCard from '../components/MovieCard';
import Spinner from '../components/Spinner';
import { useMovieSearch } from '../hooks/useMovieSearch';
import type { Movie } from '../types';

const CATEGORIES = [
  { label: 'Telugu', path: '/telugu' },
  { label: 'English', path: '/english' },
  { label: 'Hindi', path: '/hindi' },
  { label: 'Tamil', path: '/tamil' },
  { label: 'Horror', path: '/horror' },
  { label: 'Comedy', path: '/comedy' },
  { label: 'Family', path: '/family' },
];

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { movies, loading, error } = useMovieSearch(query);
  const { movies: teluguMovies, loading: teluguLoading, error: teluguError } = useMovieSearch('Telugu movies');

  const results = useMemo(() => movies, [movies]);

  return (
    <div>
      <SearchBar value={query} onChange={setQuery} />

      <div style={{ marginBottom: 24 }}>
        <h2 style={{ margin: '0 0 12px' }}>Browse categories</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {CATEGORIES.map((category) => (
            <button
              key={category.label}
              type="button"
              onClick={() => navigate(category.path)}
              style={{
                padding: '10px 16px',
                borderRadius: 999,
                border: '1px solid #ccc',
                background: '#fff',
                color: '#000',
                cursor: 'pointer',
              }}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      <section style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ margin: 0 }}>Telugu Movies</h2>
          <button type="button" onClick={() => navigate('/telugu')} style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #ccc' }}>
            View all
          </button>
        </div>
        {teluguLoading ? (
          <Spinner />
        ) : teluguError ? (
          <p style={{ color: 'red' }}>{teluguError}</p>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
            {teluguMovies.slice(0, 8).map((movie: Movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </section>

      {loading ? (
        <Spinner />
      ) : error ? (
        <p style={{ color: 'red' }}>{error}</p>
      ) : results.length === 0 && query ? (
        <p>No results found for “{query}”.</p>
      ) : results.length === 0 ? (
        <p>Choose a category or search for movies to see results.</p>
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
