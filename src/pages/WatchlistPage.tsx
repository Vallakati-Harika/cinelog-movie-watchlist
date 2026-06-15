import { useMemo, useState } from 'react';
import FilterSort from '../components/FilterSort';
import WatchlistItemCard from '../components/WatchlistItem';
import { useWatchlist } from '../context/WatchlistContext';
import type { WatchlistItem } from '../types';

export default function WatchlistPage() {
  const { watchlist } = useWatchlist();
  const [filter, setFilter] = useState<'all' | 'watched' | 'unwatched' | 'in-progress'>('all');
  const [sort, setSort] = useState<'rating' | 'year' | 'title' | 'added' | 'progress'>('added');
  const [languageFilter, setLanguageFilter] = useState('all');

  const filtered = useMemo(() => {
    return watchlist.filter((item) => {
      // Status filter
      if (filter === 'watched' && !item.watched) return false;
      if (filter === 'unwatched' && (item.watched || item.progress > 0)) return false;
      if (filter === 'in-progress' && (item.watched || item.progress === 0)) return false;

      // Language filter
      if (languageFilter !== 'all' && item.original_language !== languageFilter) return false;

      return true;
    });
  }, [filter, languageFilter, watchlist]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      switch (sort) {
        case 'rating':
          return b.vote_average - a.vote_average;
        case 'year':
          return Number(b.release_date?.slice(0, 4) || 0) - Number(a.release_date?.slice(0, 4) || 0);
        case 'title':
          return a.title.localeCompare(b.title);
        case 'progress':
          return b.progress - a.progress;
        case 'added':
        default:
          return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
      }
    });
  }, [filtered, sort]);

  const statusSections = useMemo(() => {
    const toWatch = sorted.filter((item) => !item.watched && item.progress === 0);
    const inProgress = sorted.filter((item) => !item.watched && item.progress > 0);
    const watched = sorted.filter((item) => item.watched);

    if (filter !== 'all') {
      const titleMap: Record<string, string> = {
        watched: 'Watched',
        'in-progress': 'In Progress',
        unwatched: 'To Watch',
        all: 'All Movies',
      };

      return [{
        key: filter,
        title: titleMap[filter],
        items: sorted,
      }];
    }

    return [
      { key: 'unwatched', title: 'To Watch', items: toWatch },
      { key: 'in-progress', title: 'In Progress', items: inProgress },
      { key: 'watched', title: 'Watched', items: watched },
    ];
  }, [filter, sorted]);

  return (
    <div style={{ padding: '32px 36px', maxWidth: 1200, margin: '0 auto', width: '100%' }}>
      <div className="anim-fade-in-up">
        <h1 style={{ marginBottom: 4 }}>My Watchlist</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
          Track and manage your saved movies
        </p>
      </div>

      <FilterSort
        filter={filter}
        sort={sort}
        languageFilter={languageFilter}
        onFilterChange={setFilter}
        onSortChange={setSort}
        onLanguageChange={setLanguageFilter}
        activeCount={sorted.length}
      />

      {sorted.length === 0 ? (
        <div
          className="glass-card anim-fade-in"
          style={{
            padding: '60px 24px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 48, marginBottom: 16 }} />
          <h3 style={{ marginBottom: 8, color: 'var(--text-primary)' }}>
            {watchlist.length === 0 ? 'Your watchlist is empty' : 'No movies match your filters'}
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
            {watchlist.length === 0
              ? 'Start adding movies from the dashboard or browse pages to build your collection.'
              : 'Try adjusting your filters to see more results.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          {statusSections.map((section, index) => (
            <section
              key={section.key}
              className="anim-fade-in-up"
              style={{ animationDelay: `${Math.min(index * 0.06, 0.3)}s`, opacity: 0 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div>
                  <h2 style={{ margin: 0 }}>{section.title}</h2>
                  <p style={{ margin: '6px 0 0', color: 'var(--text-secondary)', fontSize: 14 }}>
                    {section.items.length} movie{section.items.length === 1 ? '' : 's'}
                  </p>
                </div>
              </div>

              {section.items.length === 0 ? (
                <div
                  className="glass-card"
                  style={{ padding: '28px 24px', textAlign: 'center' }}
                >
                  <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                    {filter === 'all'
                      ? 'No movies in this section yet.'
                      : 'No movies match your selected filter.'}
                  </p>
                </div>
              ) : (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                    gap: 16,
                  }}
                >
                  {section.items.map((item: WatchlistItem, i: number) => (
                    <div
                      key={item.id}
                      className="anim-fade-in-up"
                      style={{ animationDelay: `${Math.min(i * 0.04, 0.4)}s`, opacity: 0 }}
                    >
                      <WatchlistItemCard item={item} />
                    </div>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
