import { useWatchlist } from '../context/WatchlistContext';
import MovieCard from './MovieCard';

export default function Watchlist() {
  const { watchlist } = useWatchlist();

  if (!watchlist.length) {
    return <p>Your watchlist is empty.</p>;
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      {watchlist.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </div>
  );
}
