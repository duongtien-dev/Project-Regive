'use client';

import { useSyncExternalStore } from 'react';

const eventName = 'regive:filters';
const subscribe = (onChange: () => void) => {
  window.addEventListener('popstate', onChange);
  window.addEventListener(eventName, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(eventName, onChange);
  };
};
const getSnapshot = () => window.location.search;
const getServerSnapshot = () => '';

export function useUrlFilters<Filters extends Record<string, string>>(defaults: Filters) {
  const search = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const params = new URLSearchParams(search);
  const filters = Object.fromEntries(Object.entries(defaults).map(([key, value]) => [key, params.get(key) ?? value])) as Filters;
  const updateFilters = (updates: Partial<Filters>) => {
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries(updates)) {
      if (value === defaults[key] || !value) url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    }
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    window.dispatchEvent(new Event(eventName));
  };
  return [filters, updateFilters] as const;
}
