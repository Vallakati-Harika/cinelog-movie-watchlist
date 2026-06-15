import type { ChangeEvent } from 'react';

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export default function SearchBar({ value, onChange }: Props) {
  return (
    <div style={{ marginBottom: 20 }}>
      <input
        aria-label="search movies"
        type="search"
        value={value}
        onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value)}
        placeholder="Search movies..."
        style={{ width: '100%', padding: '12px 14px', fontSize: 16, borderRadius: 8, border: '1px solid #ccc' }}
      />
    </div>
  );
}
