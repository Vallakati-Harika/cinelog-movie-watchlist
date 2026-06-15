import { LANGUAGES } from '../types';

type FilterOption = 'all' | 'watched' | 'unwatched' | 'in-progress';
type SortOption = 'rating' | 'year' | 'title' | 'added' | 'progress';

type Props = {
  filter: FilterOption;
  sort: SortOption;
  languageFilter: string;
  onFilterChange: (value: FilterOption) => void;
  onSortChange: (value: SortOption) => void;
  onLanguageChange: (value: string) => void;
  activeCount?: number;
};

const FILTER_OPTIONS: { value: FilterOption; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'unwatched', label: 'Unwatched' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'watched', label: 'Watched' },
];

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'added', label: 'Date Added' },
  { value: 'rating', label: 'Rating' },
  { value: 'year', label: 'Year' },
  { value: 'title', label: 'Title A-Z' },
  { value: 'progress', label: 'Progress' },
];

export default function FilterSort({
  filter,
  sort,
  languageFilter,
  onFilterChange,
  onSortChange,
  onLanguageChange,
  activeCount,
}: Props) {
  const hasActiveFilters = filter !== 'all' || languageFilter !== 'all';

  return (
    <div style={{ marginBottom: 24 }}>
      {/* Status filter pills */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            className="btn btn-sm btn-pill"
            onClick={() => onFilterChange(opt.value)}
            style={{
              background: filter === opt.value
                ? 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(236,72,153,0.15))'
                : 'var(--bg-glass)',
              border: filter === opt.value
                ? '1px solid rgba(139,92,246,0.3)'
                : '1px solid var(--border-subtle)',
              color: filter === opt.value ? 'var(--text-primary)' : 'var(--text-secondary)',
              fontWeight: filter === opt.value ? 600 : 400,
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Sort and language row */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Language filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>Language:</span>
          <select
            value={languageFilter}
            onChange={(e) => onLanguageChange(e.target.value)}
            style={{
              padding: '6px 12px',
              background: 'var(--bg-input)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            <option value="all">All Languages</option>
            {Object.entries(LANGUAGES).map(([code, name]) => (
              <option key={code} value={code}>{name}</option>
            ))}
          </select>
        </div>

        {/* Sort */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>↕️ Sort:</span>
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            style={{
              padding: '6px 12px',
              background: 'var(--bg-input)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Active filters count */}
        {hasActiveFilters && (
          <button
            className="btn btn-sm btn-ghost"
            onClick={() => {
              onFilterChange('all');
              onLanguageChange('all');
            }}
            style={{ fontSize: 12, color: 'var(--accent-start)' }}
          >
            Clear filters
          </button>
        )}

        {/* Result count */}
        {activeCount !== undefined && (
          <span
            style={{
              marginLeft: 'auto',
              fontSize: 13,
              color: 'var(--text-muted)',
            }}
          >
            {activeCount} {activeCount === 1 ? 'movie' : 'movies'}
          </span>
        )}
      </div>
    </div>
  );
}
