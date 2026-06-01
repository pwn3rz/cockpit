import { useState, useEffect, useCallback } from 'react';

export interface FavoriteAppIdentifier {
  groupId: string;
  linkId: string;
}

const STORAGE_KEY = 'seatrium_favorite_apps';
const MAX_FAV = 5;

export function useFavoriteApps() {
  const [favoriteApps, setFavoriteApps] = useState<FavoriteAppIdentifier[]>([]);

  const loadApps = () => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setFavoriteApps(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  };

  useEffect(() => {
    loadApps();
    
    const handleEvent = () => loadApps();
    window.addEventListener('seatrium_favorite_apps_changed', handleEvent);
    
    return () => window.removeEventListener('seatrium_favorite_apps_changed', handleEvent);
  }, []);

  const addFavorite = useCallback((groupId: string, linkId: string) => {
    setFavoriteApps((prev) => {
      // Don't add if it already exists
      if (prev.some(app => app.groupId === groupId && app.linkId === linkId)) return prev;
      
      // If exceeds max, don't add (enforced by UI as well)
      if (prev.length >= MAX_FAV) return prev;
      
      const newApps = [...prev, { groupId, linkId }];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newApps));
      window.dispatchEvent(new Event('seatrium_favorite_apps_changed'));
      return newApps;
    });
  }, []);

  const removeFavorite = useCallback((linkId: string) => {
    setFavoriteApps((prev) => {
      const newApps = prev.filter(app => app.linkId !== linkId);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newApps));
      window.dispatchEvent(new Event('seatrium_favorite_apps_changed'));
      return newApps;
    });
  }, []);

  return { favoriteApps, addFavorite, removeFavorite };
}
