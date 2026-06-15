import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Movie } from '../types';
import { useWatchlist } from '../context/WatchlistContext';

type Props = {
  movie: Movie;
  variant?: 'default' | 'compact';
};

export default function MovieCard({ movie, variant = 'default' }: Props) {
  const navigate = useNavigate();
  const { addToWatchlist, removeFromWatchlist, isInWatchlist } = useWatchlist();

  const posterUrl = useMemo(
    () => (movie.poster_path ? `https://image.tmdb.org/t/p/w400${movie.poster_path}` : ''),
    [movie.poster_path],
  );

  const inWatchlist = isInWatchlist(movie.id);
  const isCompact = variant === 'compact';

  return (
    <article
      className="glass-card card-hover"
      style={{
        width: isCompact ? 200 : 240,
        overflow: 'hidden',
        cursor: 'pointer',
        flexShrink: 0,
      }}
      onClick={() => navigate(`/movie/${movie.id}`)}
    >
      <div style={{ position: 'relative', minHeight: isCompact ? 270 : 320, background: 'var(--bg-glass)' }}>
        {posterUrl ? (
          <img
            src={posterUrl}
            alt={movie.title}
            loading="lazy"
            style={{ width: '100%', height: isCompact ? 270 : 320, objectFit: 'cover', display: 'block' }}
          />
        ) : (
          <div
            style={{
              width: '100%',
              height: isCompact ? 270 : 320,
              display: 'grid',
              placeItems: 'center',
              color: 'var(--text-muted)',
              padding: 16,
              textAlign: 'center',
              fontSize: 14,
            }}
          >
            No poster
          </div>
        )}

        {/* Rating badge */}
        <span
          style={{
            position: 'absolute',
            left: 10,
            top: 10,
            background: 'rgba(0,0,0,0.7)',
            backdropFilter: 'blur(8px)',
            color: '#fff',
            padding: '5px 10px',
            borderRadius: 'var(--radius-full)',
            fontSize: 12,
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
          }}
        >
          Rating {movie.vote_average.toFixed(1)}
        </span>

        {/* Watchlist badge */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            inWatchlist ? removeFromWatchlist(movie.id) : addToWatchlist(movie);
          }}
          style={{
            position: 'absolute',
            right: 10,
            top: 10,
            width: 32,
            height: 32,
            borderRadius: 'var(--radius-full)',
            background: inWatchlist ? 'var(--accent-start)' : 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 14,
            transition: 'all 0.2s ease',
            border: 'none',
            cursor: 'pointer',
          }}
          title={inWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
        >
          {inWatchlist ? '✓' : '+'}
        </button>

        {/* Gradient overlay at bottom */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 80,
            background: 'linear-gradient(transparent, rgba(18,18,26,0.95))',
            pointerEvents: 'none',
          }}
        />
      </div>

      <div style={{ padding: isCompact ? '10px 12px 14px' : '14px 16px 18px' }}>
        <h3
          style={{
            margin: 0,
            fontSize: isCompact ? 13 : 15,
            fontWeight: 600,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            lineHeight: 1.3,
          }}
        >
          {movie.title}
        </h3>
        <p
          style={{
            margin: '4px 0 0',
            fontSize: isCompact ? 11 : 12,
            color: 'var(--text-muted)',
          }}
        >
          {movie.release_date ? movie.release_date.slice(0, 4) : 'N/A'}
        </p>
        {!isCompact && (
          <p
            style={{
              margin: '8px 0 0',
              fontSize: 13,
              color: 'var(--text-secondary)',
              lineHeight: 1.5,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {movie.overview || 'No description available.'}
          </p>
        )}
      </div>
    </article>
  );
}
