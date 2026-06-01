import { useState, useEffect, useCallback } from 'react';

export interface RecentAppIdentifier {
  groupId: string;
  linkId: string;
}

const STORAGE_KEY = 'seatrium_recent_apps';
const MAX_RECENT = 8;

export function useRecentApps() {
  const [recentApps, setRecentApps] = useState<RecentAppIdentifier[]>([]);

  const loadApps = () => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setRecentApps(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  };

  useEffect(() => {
    loadApps();
    
    const handleEvent = () => loadApps();
    window.addEventListener('seatrium_recent_apps_changed', handleEvent);
    
    return () => window.removeEventListener('seatrium_recent_apps_changed', handleEvent);
  }, []);

  const addRecentApp = useCallback((groupId: string, linkId: string) => {
    setRecentApps((prev) => {
      const filtered = prev.filter(app => !(app.groupId === groupId && app.linkId === linkId));
      const newApps = [{ groupId, linkId }, ...filtered].slice(0, MAX_RECENT);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newApps));
      window.dispatchEvent(new Event('seatrium_recent_apps_changed'));
      return newApps;
    });
  }, []);

  const clearRecentApps = useCallback(() => {
    setRecentApps([]);
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event('seatrium_recent_apps_changed'));
  }, []);

  return { recentApps, addRecentApp, clearRecentApps };
}
