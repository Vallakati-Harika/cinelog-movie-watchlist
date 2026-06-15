import { useState } from 'react';
import SearchBar from '../components/SearchBar';
import MovieCard from '../components/MovieCard';
import Spinner from '../components/Spinner';
import { useMovieSearch } from '../hooks/useMovieSearch';

export default function Home() {
  const [query, setQuery] = useState('');
  const { movies, loading, error } = useMovieSearch(query);

  return (
    <div style={{ padding: 16 }}>
      <SearchBar value={query} onChange={setQuery} />
      {loading ? (
        <Spinner />
      ) : error ? (
        <p style={{ color: 'red' }}>{error}</p>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 12 }}>
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}
