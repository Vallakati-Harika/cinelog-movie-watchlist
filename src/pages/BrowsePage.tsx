import { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import { useDiscoverMovies } from '../hooks/useDiscoverMovies';
import { useMovieSearch } from '../hooks/useMovieSearch'; 
import { LANGUAGES, GENRE_MAP } from '../types';
import type { Movie } from '../types';

const LANGUAGE_LIST = Object.entries(LANGUAGES).map(([code, name]) => ({ code, name }));

const GENRE_LIST = Object.entries(GENRE_MAP).map(([id, name]) => ({ id: Number(id), name }));

export default function BrowsePage() {
  const { category, genreId } = useParams();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  // Determine what to fetch
  const discoverParams = useMemo<Record<string, string | number | boolean> | null>(() => {
    if (searchQuery) return null; // use search instead
    const params: Record<string, string | number | boolean> = { sort_by: 'popularity.desc' };
    if (genreId) {
      params.with_genres = Number(genreId);
    } else if (category && LANGUAGES[category]) {
      params.with_original_language = category;
    }
    return params;
  }, [category, genreId, searchQuery]);

  const { movies: discoverMovies, loading: discoverLoading } = useDiscoverMovies(discoverParams);
  const { movies: searchMovies, loading: searchLoading } = useMovieSearch(searchQuery);

  const movies = searchQuery ? searchMovies : discoverMovies;
  const loading = searchQuery ? searchLoading : discoverLoading;

  const pageTitle = genreId
    ? GENRE_MAP[Number(genreId)] || 'Genre'
    : category && LANGUAGES[category]
    ? LANGUAGES[category]
    : 'Popular';

  return (
    <div style={{ padding: '32px 36px', maxWidth: 1200, margin: '0 auto', width: '100%' }}>
      <div className="anim-fade-in-up">
        <h1 style={{ marginBottom: 4 }}>Browse: {pageTitle} Movies</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
          Discover movies across languages and genres
        </p>
      </div>

      {/* Search */}
      <div style={{ marginBottom: 24 }}>
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search for any movie..."
          className="input-field"
          style={{ maxWidth: 500 }}
        />
      </div>

      {/* Quick filters */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ marginBottom: 12 }}>
          <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500, marginRight: 10 }}>Languages:</span>
          <div style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              className="btn btn-sm btn-pill"
              onClick={() => navigate('/browse')}
              style={{
                background: !category && !genreId ? 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(236,72,153,0.15))' : 'var(--bg-glass)',
                border: !category && !genreId ? '1px solid rgba(139,92,246,0.3)' : '1px solid var(--border-subtle)',
                color: !category && !genreId ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontSize: 12,
              }}
            >
              All
            </button>
            {LANGUAGE_LIST.map((lang) => (
              <button
                key={lang.code}
                className="btn btn-sm btn-pill"
                onClick={() => navigate(`/browse/${lang.code}`)}
                style={{
                  background: category === lang.code ? 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(236,72,153,0.15))' : 'var(--bg-glass)',
                  border: category === lang.code ? '1px solid rgba(139,92,246,0.3)' : '1px solid var(--border-subtle)',
                  color: category === lang.code ? 'var(--text-primary)' : 'var(--text-secondary)',
                  fontSize: 12,
                }}
              >
                {lang.name}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500, marginRight: 10 }}>Genres:</span>
          <div style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
            {GENRE_LIST.slice(0, 12).map((genre) => (
              <button
                key={genre.id}
                className="btn btn-sm btn-pill"
                onClick={() => navigate(`/browse/genre/${genre.id}`)}
                style={{
                  background: Number(genreId) === genre.id ? 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(236,72,153,0.15))' : 'var(--bg-glass)',
                  border: Number(genreId) === genre.id ? '1px solid rgba(139,92,246,0.3)' : '1px solid var(--border-subtle)',
                  color: Number(genreId) === genre.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                  fontSize: 12,
                }}
              >
                {genre.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 380 }} />
          ))}
        </div>
      ) : movies.length === 0 ? (
        <div className="glass-card" style={{ padding: '60px 24px', textAlign: 'center' }}>
          <h3 style={{ marginBottom: 8 }}>No movies found</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Try a different search or filter.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
          {movies.map((movie: Movie, i: number) => (
            <div
              key={movie.id}
              className="anim-fade-in-up"
              style={{ animationDelay: `${Math.min(i * 0.04, 0.4)}s`, opacity: 0 }}
            >
              <MovieCard movie={movie} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
