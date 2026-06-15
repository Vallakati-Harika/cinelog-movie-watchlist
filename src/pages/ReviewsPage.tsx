import { useEffect, useState } from 'react';
import type { Movie, Review, UserReview } from '../types';
import { getTrending } from '../utils/tmdb';
import { useReviews } from '../hooks/useReviews';

const USER_REVIEWS_KEY = 'cinelog-user-reviews';

function getStoredReviews(): UserReview[] {
  try {
    const raw = localStorage.getItem(USER_REVIEWS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function StarDisplay({ rating, max = 10 }: { rating: number | null; max?: number }) {
  if (rating === null) return null;
  const stars = Math.round((rating / max) * 5);
  return (
    <span className="star-rating" style={{ fontSize: 14 }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} style={{ opacity: i < stars ? 1 : 0.25 }}>★</span>
      ))}
      <span style={{ marginLeft: 6, color: 'var(--text-secondary)', fontSize: 12 }}>{rating.toFixed(1)}/10</span>
    </span>
  );
}

export default function ReviewsPage() {
  const [trendingMovies, setTrendingMovies] = useState<Movie[]>([]);
  const [selectedMovieId, setSelectedMovieId] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<'recent' | 'rating'>('recent');
  const [userReviews] = useState<UserReview[]>(getStoredReviews);
  const { reviews, loading } = useReviews(selectedMovieId);

  useEffect(() => {
    getTrending().then((r) => {
      setTrendingMovies(r.results.slice(0, 12));
      if (r.results.length > 0) {
        setSelectedMovieId(r.results[0].id);
      }
    });
  }, []);

  const selectedMovie = trendingMovies.find((m) => m.id === selectedMovieId);

  const sortedReviews = [...reviews].sort((a, b) => {
    if (sortBy === 'rating') {
      return (b.rating ?? 0) - (a.rating ?? 0);
    }
    return (b.created_at ?? '').localeCompare(a.created_at ?? '');
  });

  return (
    <div style={{ padding: '32px 36px', maxWidth: 1200, margin: '0 auto', width: '100%' }}>
      <div className="anim-fade-in-up">
        <h1 style={{ marginBottom: 4 }}>Public Reviews</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
          Read what critics and audiences are saying about trending movies
        </p>
      </div>

      {/* User Reviews Section */}
      {userReviews.length > 0 && (
        <section className="anim-fade-in-up" style={{ marginBottom: 32, animationDelay: '0.05s', opacity: 0 }}>
          <h2 style={{ marginBottom: 16 }}>Your Reviews</h2>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {userReviews.map((review) => (
              <div
                key={review.movieId + review.createdAt}
                className="glass-card"
                style={{ padding: 20, flex: '1 1 340px', maxWidth: 480 }}
              >
                <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                  {review.posterPath && (
                    <img
                      src={`https://image.tmdb.org/t/p/w92${review.posterPath}`}
                      alt=""
                      style={{ width: 48, height: 72, borderRadius: 6, objectFit: 'cover' }}
                    />
                  )}
                  <div>
                    <h4 style={{ margin: 0, fontSize: 15 }}>{review.movieTitle}</h4>
                    <StarDisplay rating={review.rating} max={10} />
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                      {new Date(review.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                  {review.content}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Movie selector */}
      <div className="anim-fade-in-up" style={{ marginBottom: 24, animationDelay: '0.1s', opacity: 0 }}>
        <h2 style={{ marginBottom: 12 }}>Trending Movies — Pick one to read reviews</h2>
        <div className="horizontal-scroll" style={{ gap: 10 }}>
          {trendingMovies.map((movie) => (
            <button
              key={movie.id}
              onClick={() => setSelectedMovieId(movie.id)}
              className="btn btn-sm btn-pill"
              style={{
                background: selectedMovieId === movie.id
                  ? 'linear-gradient(135deg, rgba(139,92,246,0.25), rgba(236,72,153,0.2))'
                  : 'var(--bg-glass)',
                border: selectedMovieId === movie.id
                  ? '1px solid rgba(139,92,246,0.4)'
                  : '1px solid var(--border-subtle)',
                color: selectedMovieId === movie.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontWeight: selectedMovieId === movie.id ? 600 : 400,
                flexShrink: 0,
              }}
            >
              {movie.title}
            </button>
          ))}
        </div>
      </div>

      {/* Selected movie info */}
      {selectedMovie && (
        <div className="glass-card anim-fade-in" style={{ padding: 24, marginBottom: 24, display: 'flex', gap: 20 }}>
          {selectedMovie.poster_path && (
            <img
              src={`https://image.tmdb.org/t/p/w185${selectedMovie.poster_path}`}
              alt={selectedMovie.title}
              style={{ width: 100, borderRadius: 'var(--radius-md)', objectFit: 'cover', flexShrink: 0 }}
            />
          )}
          <div>
            <h2 style={{ margin: '0 0 4px' }}>{selectedMovie.title}</h2>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>
              {selectedMovie.release_date?.slice(0, 4)} · Rating {selectedMovie.vote_average.toFixed(1)}
            </div>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
              {selectedMovie.overview?.slice(0, 200)}{selectedMovie.overview?.length > 200 ? '…' : ''}
            </p>
          </div>
        </div>
      )}

      {/* Sort */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {[
          { value: 'recent' as const, label: 'Most Recent' },
          { value: 'rating' as const, label: 'Highest Rated' },
        ].map((opt) => (
          <button
            key={opt.value}
            className="btn btn-sm btn-pill"
            onClick={() => setSortBy(opt.value)}
            style={{
              background: sortBy === opt.value
                ? 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(236,72,153,0.15))'
                : 'var(--bg-glass)',
              border: sortBy === opt.value
                ? '1px solid rgba(139,92,246,0.3)'
                : '1px solid var(--border-subtle)',
              color: sortBy === opt.value ? 'var(--text-primary)' : 'var(--text-secondary)',
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Reviews list */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 140 }} />
          ))}
        </div>
      ) : sortedReviews.length === 0 ? (
        <div className="glass-card" style={{ padding: '48px 24px', textAlign: 'center' }}>
          <h3 style={{ marginBottom: 4 }}>No reviews yet</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
            Select a movie above to see public reviews.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {sortedReviews.map((review: Review, i: number) => (
            <ReviewCard key={review.id} review={review} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}

function ReviewCard({ review, index }: { review: Review; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = review.content.length > 300;

  return (
    <div
      className="glass-card anim-fade-in-up"
      style={{ padding: 24, animationDelay: `${Math.min(index * 0.06, 0.3)}s`, opacity: 0 }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Avatar */}
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 'var(--radius-full)',
              background: 'var(--accent-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: 16,
              color: '#fff',
              flexShrink: 0,
            }}
          >
            {review.author?.[0]?.toUpperCase() || '?'}
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 15 }}>{review.author}</div>
            {review.created_at && (
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {new Date(review.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </div>
            )}
          </div>
        </div>
        <StarDisplay rating={review.rating} />
      </div>

      {/* Content */}
      <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0, whiteSpace: 'pre-wrap' }}>
        {expanded || !isLong ? review.content : review.content.slice(0, 300) + '…'}
      </p>
      {isLong && (
        <button
          onClick={() => setExpanded(!expanded)}
          style={{
            marginTop: 8,
            fontSize: 13,
            fontWeight: 600,
            color: 'var(--accent-start)',
            cursor: 'pointer',
            padding: 0,
          }}
        >
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
    </div>
  );
}
