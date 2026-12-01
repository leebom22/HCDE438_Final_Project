import { useEffect, useState } from 'react';
import { getHolidays } from '../lib/holidays';

// Returns the holiday name for a date key, or null.
export function useHoliday(dateKey) {
  const [holiday, setHoliday] = useState(null);

  useEffect(() => {
    let active = true; // ignore answers that arrive after the date changed
    setHoliday(null);
    getHolidays(dateKey.slice(0, 4))
      .then((byDate) => {
        if (active) setHoliday(byDate.get(dateKey) ?? null);
      })
      .catch((err) => {
        console.warn('Could not load holidays', err);
      });
    return () => {
      active = false;
    };
  }, [dateKey]);

  return holiday;
}