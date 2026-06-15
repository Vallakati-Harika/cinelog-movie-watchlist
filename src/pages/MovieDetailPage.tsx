import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMovieDetail } from '../hooks/useMovieDetail';
import { useWatchlist } from '../context/WatchlistContext';
import type { Review, UserReview } from '../types';

const USER_REVIEWS_KEY = 'cinelog-user-reviews';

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

export default function MovieDetailPage() {
  const navigate = useNavigate();
  const params = useParams();
  const movieId = params.id ? Number(params.id) : null;
  const { movie, loading, error } = useMovieDetail(movieId);
  const { addToWatchlist, removeFromWatchlist, isInWatchlist } = useWatchlist();

  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(7);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const inWatchlist = movie ? isInWatchlist(movie.id) : false;

  function handleSubmitReview() {
    if (!movie || !reviewText.trim()) return;
    const stored: UserReview[] = (() => {
      try { return JSON.parse(localStorage.getItem(USER_REVIEWS_KEY) || '[]'); } catch { return []; }
    })();
    stored.push({
      movieId: movie.id,
      movieTitle: movie.title,
      posterPath: movie.poster_path,
      author: 'You',
      content: reviewText.trim(),
      rating: reviewRating,
      createdAt: new Date().toISOString(),
    });
    localStorage.setItem(USER_REVIEWS_KEY, JSON.stringify(stored));
    setReviewSubmitted(true);
    setReviewText('');
  }

  if (loading) {
    return (
      <div style={{ padding: '32px 36px', maxWidth: 1000, margin: '0 auto' }}>
        <div className="skeleton" style={{ height: 500, borderRadius: 'var(--radius-lg)' }} />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '32px 36px', textAlign: 'center' }}>
        <p style={{ color: '#ef4444' }}>{error}</p>
      </div>
    );
  }

  if (!movie) {
    return (
      <div style={{ padding: '32px 36px', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Movie details not found.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '32px 36px', maxWidth: 1000, margin: '0 auto', width: '100%' }}>
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="btn btn-ghost btn-sm"
        style={{ marginBottom: 20 }}
      >
        ← Back
      </button>

      {/* Hero */}
      <div className="glass-card anim-fade-in" style={{ padding: 0, overflow: 'hidden', marginBottom: 32 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
          {/* Poster */}
          {movie.poster_path && (
            <div style={{ flexShrink: 0, width: 300 }}>
              <img
                src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                alt={movie.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', minHeight: 400 }}
              />
            </div>
          )}

          {/* Info */}
          <div style={{ flex: 1, padding: '32px 36px', minWidth: 280 }}>
            <h1 style={{ fontSize: '1.75rem', marginBottom: 8 }}>{movie.title}</h1>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
              {movie.genres.map((g) => (
                <span key={g.id} className="badge badge-accent">{g.name}</span>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 20, marginBottom: 16, flexWrap: 'wrap', fontSize: 14, color: 'var(--text-secondary)' }}>
              <span>Release: {movie.release_date || 'N/A'}</span>
              <span>Length: {movie.runtime} min</span>
              <span>Rating: {movie.vote_average.toFixed(1)}/10</span>
            </div>

            <p style={{ fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 24 }}>
              {movie.overview}
            </p>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                className="btn btn-primary"
                onClick={() => inWatchlist ? removeFromWatchlist(movie.id) : addToWatchlist(movie)}
              >
                {inWatchlist ? '✓ In Watchlist' : '+ Add to Watchlist'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Cast */}
      {movie.cast && movie.cast.length > 0 && (
        <section className="anim-fade-in-up" style={{ marginBottom: 32, animationDelay: '0.1s', opacity: 0 }}>
          <h2 style={{ marginBottom: 16 }}>Cast</h2>
          <div className="horizontal-scroll">
            {movie.cast.map((c) => (
              <div
                key={c.id}
                className="glass-card"
                style={{ width: 120, overflow: 'hidden', flexShrink: 0, textAlign: 'center' }}
              >
                {c.profile_path ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w185${c.profile_path}`}
                    alt={c.name}
                    style={{ width: '100%', height: 150, objectFit: 'cover', display: 'block' }}
                  />
                ) : (
                  <div style={{ width: '100%', height: 150, background: 'var(--bg-glass)', display: 'grid', placeItems: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
                    No image
                  </div>
                )}
                <div style={{ padding: '8px 8px 12px' }}>
                  <div style={{ fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {c.name}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {c.character}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Trailer */}
      {movie.trailer && movie.trailer.site === 'YouTube' && (
        <section className="anim-fade-in-up" style={{ marginBottom: 32, animationDelay: '0.15s', opacity: 0 }}>
          <h2 style={{ marginBottom: 16 }}>Trailer</h2>
          <div className="glass-card" style={{ overflow: 'hidden', padding: 0 }}>
            <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0 }}>
              <iframe
                title="trailer"
                src={`https://www.youtube.com/embed/${movie.trailer.key}`}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  border: 'none',
                }}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </section>
      )}

      {/* Reviews */}
      <section className="anim-fade-in-up" style={{ marginBottom: 32, animationDelay: '0.2s', opacity: 0 }}>
        <h2 style={{ marginBottom: 16 }}>Reviews</h2>

        {/* Write review */}
        {!reviewSubmitted ? (
          <div className="glass-card" style={{ padding: 24, marginBottom: 20 }}>
            <h3 style={{ fontSize: 15, marginBottom: 12 }}>Write a Review</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Your rating:</span>
              <div style={{ display: 'flex', gap: 4 }}>
                {Array.from({ length: 10 }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setReviewRating(i + 1)}
                    style={{
                      fontSize: 18,
                      opacity: i < reviewRating ? 1 : 0.2,
                      transition: 'opacity 0.15s',
                      cursor: 'pointer',
                    }}
                  >
                    ★
                  </button>
                ))}
              </div>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{reviewRating}/10</span>
            </div>
            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Share your thoughts about this movie..."
              className="input-field"
              style={{ minHeight: 100, resize: 'vertical', marginBottom: 12 }}
            />
            <button
              className="btn btn-primary btn-sm"
              onClick={handleSubmitReview}
              disabled={!reviewText.trim()}
            >
              Submit Review
            </button>
          </div>
        ) : (
          <div className="glass-card" style={{ padding: 20, marginBottom: 20, textAlign: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--success)' }}>✓ Review submitted! You can see it on the Reviews page.</span>
          </div>
        )}

        {/* TMDB reviews */}
        {movie.reviews && movie.reviews.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {movie.reviews.map((r: Review) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </div>
        ) : (
          <div className="glass-card" style={{ padding: '32px 24px', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No public reviews yet for this movie.</p>
          </div>
        )}
      </section>
    </div>
  );
}

function ReviewCard({ review }: { review: Review }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = review.content.length > 300;

  return (
    <div className="glass-card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 'var(--radius-full)',
              background: 'var(--accent-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: 14,
              color: '#fff',
            }}
          >
            {review.author?.[0]?.toUpperCase() || '?'}
          </div>
          <span style={{ fontWeight: 600, fontSize: 14 }}>{review.author}</span>
        </div>
        <StarDisplay rating={review.rating} />
      </div>
      <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0, whiteSpace: 'pre-wrap' }}>
        {expanded || !isLong ? review.content : review.content.slice(0, 300) + '…'}
      </p>
      {isLong && (
        <button
          onClick={() => setExpanded(!expanded)}
          style={{ marginTop: 8, fontSize: 13, fontWeight: 600, color: 'var(--accent-start)', cursor: 'pointer', padding: 0 }}
        >
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
    </div>
  );
}
