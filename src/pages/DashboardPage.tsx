import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWatchlist } from '../context/WatchlistContext';
import { useTrending, useTopRated } from '../hooks/useTrending';
import MovieCard from '../components/MovieCard';
import WatchlistItemCard from '../components/WatchlistItem';
import type { Movie } from '../types';
import { LANGUAGES } from '../types';

const LANGUAGE_CARDS = [
  { code: 'te', color: '#f59e0b' },
  { code: 'hi', color: '#ef4444' },
  { code: 'en', color: '#3b82f6' },
  { code: 'ta', color: '#10b981' },
  { code: 'ko', color: '#8b5cf6' },
  { code: 'ja', color: '#ec4899' },
  { code: 'es', color: '#f97316' },
  { code: 'fr', color: '#06b6d4' },
];

const GENRE_CARDS = [
  { id: 27, label: 'Horror', color: '#ef4444' },
  { id: 35, label: 'Comedy', color: '#f59e0b' },
  { id: 10751, label: 'Family', color: '#10b981' },
  { id: 28, label: 'Action', color: '#f97316' },
  { id: 10749, label: 'Romance', color: '#ec4899' },
  { id: 878, label: 'Sci-Fi', color: '#8b5cf6' },
  { id: 53, label: 'Thriller', color: '#64748b' },
  { id: 16, label: 'Animation', color: '#06b6d4' },
];

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const { watchlist } = useWatchlist();
  const { movies: trending, loading: trendingLoading } = useTrending();
  const { movies: topRated, loading: topLoading } = useTopRated();
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<'watchlist' | 'watched' | 'inprogress' | null>(null);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const watchedCount = watchlist.filter((i) => i.watched).length;
  const inProgressCount = watchlist.filter((i) => i.progress > 0 && i.progress < 100).length;
  const continueWatching = watchlist.filter((i) => i.progress > 0 && !i.watched).slice(0, 6);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div style={{ padding: '32px 36px', maxWidth: 1200, margin: '0 auto', width: '100%' }}>
      {/* Hero */}
      <section className="anim-fade-in-up" style={{ marginBottom: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 4 }}>
              {greeting}, <span className="gradient-text">{user?.name?.split(' ')[0] || 'Movie fan'}</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
              Here's what's happening in your movie universe
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-secondary"
              style={{ minWidth: 110, padding: '10px 16px' }}
            >
              Log out
            </button>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', gap: 16, marginTop: 24, flexWrap: 'wrap' }}>
          {[
            { label: 'Watchlist', value: watchlist.length, color: '#8b5cf6', key: 'watchlist' },
            { label: 'Watched', value: watchedCount, color: '#22c55e', key: 'watched' },
            { label: 'In Progress', value: inProgressCount, color: '#f59e0b', key: 'inprogress' },
          ].map((stat) => {
            const isSelected = selectedCategory === stat.key;
            return (
              <div
                key={stat.label}
                className="glass-card card-hover"
                onClick={() => setSelectedCategory(isSelected ? null : (stat.key as 'watchlist' | 'watched' | 'inprogress'))}
                style={{
                  padding: '20px 24px',
                  flex: '1 1 160px',
                  minWidth: 160,
                  cursor: 'pointer',
                  border: isSelected ? `2px solid ${stat.color}` : '1px solid var(--border-subtle)',
                  boxShadow: isSelected ? `0 0 20px ${stat.color}40` : undefined,
                  transform: isSelected ? 'translateY(-4px)' : undefined,
                  background: isSelected ? 'rgba(255, 255, 255, 0.08)' : undefined,
                  transition: 'all 0.2s ease-in-out',
                }}
              >
                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: stat.color }}>{stat.value}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 2 }}>{stat.label}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Selected Category Movies */}
      {selectedCategory && (
        <section
          className="anim-fade-in"
          style={{
            marginBottom: 40,
            padding: '24px 28px',
            background: 'rgba(22, 22, 34, 0.4)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-lg)',
            backdropFilter: 'blur(10px)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                {selectedCategory === 'watchlist' && 'Your Watchlist'}
                {selectedCategory === 'watched' && 'Watched Movies'}
                {selectedCategory === 'inprogress' && 'In Progress'}
                <span
                  style={{
                    fontSize: '0.9rem',
                    fontWeight: 500,
                    color: 'var(--text-secondary)',
                    background: 'var(--bg-glass)',
                    padding: '4px 10px',
                    borderRadius: 'var(--radius-full)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {selectedCategory === 'watchlist' && watchlist.length}
                  {selectedCategory === 'watched' && watchedCount}
                  {selectedCategory === 'inprogress' && inProgressCount}
                </span>
              </h2>
            </div>
            <button
              onClick={() => setSelectedCategory(null)}
              className="btn btn-secondary btn-sm"
              style={{
                fontSize: 12,
                padding: '6px 12px',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              Close List
            </button>
          </div>

          {/* Grid of items */}
          {(() => {
            const filteredMovies =
              selectedCategory === 'watchlist'
                ? watchlist
                : selectedCategory === 'watched'
                ? watchlist.filter((item) => item.watched)
                : watchlist.filter((item) => item.progress > 0 && !item.watched);

            if (filteredMovies.length === 0) {
              return (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <div style={{ fontSize: 36, marginBottom: 10 }} />
                  <div>No movies found in this list.</div>
                </div>
              );
            }

            return (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                  gap: 20,
                  maxHeight: '520px',
                  overflowY: 'auto',
                  paddingRight: 10,
                  paddingBottom: 10,
                }}
              >
                {filteredMovies.map((item) => (
                  <WatchlistItemCard key={item.id} item={item} />
                ))}
              </div>
            );
          })()}
        </section>
      )}

      {/* Continue Watching */}
      {continueWatching.length > 0 && (
        <section className="anim-fade-in-up" style={{ marginBottom: 40, animationDelay: '0.1s', opacity: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2>Continue Watching</h2>
          </div>
          <div className="horizontal-scroll">
            {continueWatching.map((movie) => (
              <div key={movie.id} style={{ width: 200, flexShrink: 0 }}>
                <div
                  className="glass-card card-hover"
                  style={{ overflow: 'hidden', cursor: 'pointer' }}
                  onClick={() => navigate(`/movie/${movie.id}`)}
                >
                  <div style={{ position: 'relative' }}>
                    {movie.poster_path ? (
                      <img
                        src={`https://image.tmdb.org/t/p/w300${movie.poster_path}`}
                        alt={movie.title}
                        style={{ width: '100%', height: 260, objectFit: 'cover', display: 'block' }}
                      />
                    ) : (
                      <div style={{ width: '100%', height: 260, background: 'var(--bg-glass)', display: 'grid', placeItems: 'center', color: 'var(--text-muted)' }}>
                        No poster
                      </div>
                    )}
                    {/* Progress overlay */}
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}>
                      <div className="progress-bar" style={{ borderRadius: 0, height: 3 }}>
                        <div className="progress-bar-fill" style={{ width: `${movie.progress}%` }} />
                      </div>
                    </div>
                  </div>
                  <div style={{ padding: '10px 12px' }}>
                    <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {movie.title}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{movie.progress}% watched</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Trending */}
      <section className="anim-fade-in-up" style={{ marginBottom: 40, animationDelay: '0.15s', opacity: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2>Trending This Week</h2>
        </div>
        {trendingLoading ? (
          <div className="horizontal-scroll">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ width: 220, height: 380, flexShrink: 0 }} />
            ))}
          </div>
        ) : (
          <div className="horizontal-scroll">
            {trending.slice(0, 10).map((movie: Movie) => (
              <MovieCard key={movie.id} movie={movie} variant="compact" />
            ))}
          </div>
        )}
      </section>

      {/* Browse by Language */}
      <section className="anim-fade-in-up" style={{ marginBottom: 40, animationDelay: '0.2s', opacity: 0 }}>
        <h2 style={{ marginBottom: 16 }}>Browse by Language</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
          {LANGUAGE_CARDS.map((lang) => (
            <div
              key={lang.code}
              className="glass-card card-hover"
              style={{
                padding: '20px 16px',
                textAlign: 'center',
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden',
              }}
              onClick={() => navigate(`/browse/${lang.code}`)}
            >
              <div
                style={{
                  position: 'absolute',
                  top: -20,
                  right: -20,
                  width: 60,
                  height: 60,
                  borderRadius: '50%',
                  background: lang.color,
                  opacity: 0.1,
                }}
              />
              <div style={{ fontSize: 28, marginBottom: 8 }} />
              <div style={{ fontSize: 14, fontWeight: 600 }}>{LANGUAGES[lang.code]}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Browse by Genre */}
      <section className="anim-fade-in-up" style={{ marginBottom: 40, animationDelay: '0.25s', opacity: 0 }}>
        <h2 style={{ marginBottom: 16 }}>Browse by Genre</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
          {GENRE_CARDS.map((genre) => (
            <div
              key={genre.id}
              className="glass-card card-hover"
              style={{
                padding: '20px 16px',
                textAlign: 'center',
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden',
              }}
              onClick={() => navigate(`/browse/genre/${genre.id}`)}
            >
              <div
                style={{
                  position: 'absolute',
                  top: -20,
                  right: -20,
                  width: 60,
                  height: 60,
                  borderRadius: '50%',
                  background: genre.color,
                  opacity: 0.1,
                }}
              />
              <div style={{ fontSize: 28, marginBottom: 8 }} />
              <div style={{ fontSize: 14, fontWeight: 600 }}>{genre.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Top Rated */}
      <section className="anim-fade-in-up" style={{ marginBottom: 40, animationDelay: '0.3s', opacity: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2>Top Rated</h2>
        </div>
        {topLoading ? (
          <div className="horizontal-scroll">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ width: 220, height: 380, flexShrink: 0 }} />
            ))}
          </div>
        ) : (
          <div className="horizontal-scroll">
            {topRated.slice(0, 10).map((movie: Movie) => (
              <MovieCard key={movie.id} movie={movie} variant="compact" />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
