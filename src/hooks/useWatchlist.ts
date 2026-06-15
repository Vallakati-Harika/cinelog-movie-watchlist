import { useEffect, useRef, useState } from 'react';
import type { Movie, WatchlistItem } from '../types';

const STORAGE_KEY = 'cinelog-watchlist';

function getStorageKey(email: string | null) {
  return email ? `${STORAGE_KEY}-${email.toLowerCase()}` : STORAGE_KEY;
}

function deserializeWatchlist(raw: string | null): WatchlistItem[] {
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as WatchlistItem[];
    return Array.isArray(parsed)
      ? parsed.map((item) => ({
          ...item,
          progress: item.progress ?? 0,
          lastWatchedAt: item.lastWatchedAt ?? null,
        }))
      : [];
  } catch {
    return [];
  }
}

export function useWatchlistState(userEmail: string | null) {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>(() => {
    if (typeof window === 'undefined' || !userEmail) {
      return [];
    }
    return deserializeWatchlist(localStorage.getItem(getStorageKey(userEmail)));
  });
  const previousEmail = useRef<string | null>(userEmail);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    if (userEmail !== previousEmail.current) {
      previousEmail.current = userEmail;
      if (!userEmail) {
        setWatchlist([]);
      } else {
        setWatchlist(deserializeWatchlist(localStorage.getItem(getStorageKey(userEmail))));
      }
    }
  }, [userEmail]);

  useEffect(() => {
    if (typeof window === 'undefined' || !userEmail) {
      return;
    }

    localStorage.setItem(getStorageKey(userEmail), JSON.stringify(watchlist));
  }, [watchlist, userEmail]);

  function addToWatchlist(movie: Movie) {
    setWatchlist((current) => {
      if (current.some((item) => item.id === movie.id)) {
        return current;
      }

      return [
        ...current,
        {
          ...movie,
          watched: false,
          addedAt: new Date().toISOString(),
          progress: 0,
          lastWatchedAt: null,
        },
      ];
    });
  }

  function removeFromWatchlist(id: number) {
    setWatchlist((current) => current.filter((item) => item.id !== id));
  }

  function toggleWatched(id: number) {
    setWatchlist((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              watched: !item.watched,
              progress: !item.watched ? 100 : item.progress,
              lastWatchedAt: !item.watched ? new Date().toISOString() : item.lastWatchedAt,
            }
          : item,
      ),
    );
  }

  function updateProgress(id: number, progress: number) {
    setWatchlist((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              progress: Math.min(100, Math.max(0, progress)),
              watched: progress >= 100,
              lastWatchedAt: new Date().toISOString(),
            }
          : item,
      ),
    );
  }

  function isInWatchlist(id: number) {
    return watchlist.some((item) => item.id === id);
  }

  return {
    watchlist,
    addToWatchlist,
    removeFromWatchlist,
    toggleWatched,
    updateProgress,
    isInWatchlist,
  };
}
