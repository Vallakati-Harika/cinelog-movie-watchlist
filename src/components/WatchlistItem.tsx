import { useWatchlist } from '../context/WatchlistContext';
import type { WatchlistItem } from '../types';
import { useNavigate } from 'react-router-dom';

type Props = {
  item: WatchlistItem;
};

export default function WatchlistItemCard({ item }: Props) {
  const { toggleWatched, removeFromWatchlist, updateProgress } = useWatchlist();
  const navigate = useNavigate();

  const posterUrl = item.poster_path ? `https://image.tmdb.org/t/p/w300${item.poster_path}` : '';

  return (
    <div
      className="glass-card card-hover"
      style={{ width: 220, overflow: 'hidden', flexShrink: 0 }}
    >
      {/* Poster */}
      <div
        style={{ position: 'relative', cursor: 'pointer' }}
        onClick={() => navigate(`/movie/${item.id}`)}
      >
        {posterUrl ? (
          <img
            src={posterUrl}
            alt={item.title}
            loading="lazy"
            style={{ width: '100%', height: 280, objectFit: 'cover', display: 'block' }}
          />
        ) : (
          <div style={{ width: '100%', height: 280, background: 'var(--bg-glass)', display: 'grid', placeItems: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
            No poster
          </div>
        )}

        {/* Status badge */}
        <div
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
            padding: '4px 10px',
            borderRadius: 'var(--radius-full)',
            fontSize: 11,
            fontWeight: 600,
            background: item.watched
              ? 'rgba(34,197,94,0.2)'
              : item.progress > 0
              ? 'rgba(245,158,11,0.2)'
              : 'rgba(139,92,246,0.2)',
            color: item.watched ? '#22c55e' : item.progress > 0 ? '#f59e0b' : '#a78bfa',
            backdropFilter: 'blur(8px)',
          }}
        >
          {item.watched ? '✓ Watched' : item.progress > 0 ? `${item.progress}%` : 'Unwatched'}
        </div>

        {/* Progress bar */}
        {item.progress > 0 && !item.watched && (
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}>
            <div className="progress-bar" style={{ borderRadius: 0, height: 3 }}>
              <div className="progress-bar-fill" style={{ width: `${item.progress}%` }} />
            </div>
          </div>
        )}

        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 60,
            background: 'linear-gradient(transparent, rgba(18,18,26,0.9))',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Info */}
      <div style={{ padding: '12px 14px' }}>
        <h4
          style={{
            margin: 0,
            fontSize: 14,
            fontWeight: 600,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {item.title}
        </h4>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', margin: '4px 0 10px' }}>
          {item.release_date ? item.release_date.slice(0, 4) : 'N/A'} · Rating {item.vote_average.toFixed(1)}
        </div>

        {/* Progress slider */}
        {!item.watched && (
          <div style={{ marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Progress</span>
              <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{item.progress}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={item.progress}
              onChange={(e) => updateProgress(item.id, Number(e.target.value))}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                height: 4,
                appearance: 'none',
                background: `linear-gradient(to right, var(--accent-start) ${item.progress}%, var(--bg-glass) ${item.progress}%)`,
                borderRadius: 2,
                outline: 'none',
                cursor: 'pointer',
              }}
            />
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            className="btn btn-sm"
            onClick={() => toggleWatched(item.id)}
            style={{
              flex: 1,
              fontSize: 12,
              background: item.watched ? 'rgba(34,197,94,0.15)' : 'var(--bg-glass)',
              color: item.watched ? '#22c55e' : 'var(--text-secondary)',
              border: '1px solid ' + (item.watched ? 'rgba(34,197,94,0.2)' : 'var(--border-subtle)'),
            }}
          >
            {item.watched ? '✓ Done' : 'Mark Done'}
          </button>
          <button
            className="btn btn-sm"
            onClick={() => removeFromWatchlist(item.id)}
            style={{
              fontSize: 12,
              background: 'var(--bg-glass)',
              color: 'var(--text-muted)',
              border: '1px solid var(--border-subtle)',
              padding: '6px 10px',
            }}
            title="Remove"
          >
            Remove
          </button>
        </div>

        {/* Added date */}
        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 8, textAlign: 'center' }}>
          Added {new Date(item.addedAt).toLocaleDateString()}
        </div>
      </div>
    </div>
  );
}
