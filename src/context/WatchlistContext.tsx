import { createContext, useContext, type ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';
import type { Movie, WatchlistItem } from '../types';
import { useWatchlistState } from '../hooks/useWatchlist';

export type WatchlistContextType = {
  watchlist: WatchlistItem[];
  addToWatchlist: (movie: Movie) => void;
  removeFromWatchlist: (id: number) => void;
  toggleWatched: (id: number) => void;
  updateProgress: (id: number, progress: number) => void;
  isInWatchlist: (id: number) => boolean;
};

const WatchlistContext = createContext<WatchlistContextType | null>(null);

export function WatchlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const watchlistState = useWatchlistState(user?.email || null);

  return <WatchlistContext.Provider value={watchlistState}>{children}</WatchlistContext.Provider>;
}

export function useWatchlist() {
  const context = useContext(WatchlistContext);
  if (!context) {
    throw new Error('useWatchlist must be used within a WatchlistProvider');
  }
  return context;
}
