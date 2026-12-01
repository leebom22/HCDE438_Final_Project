// Public holidays from the Nager.Date API (free, no API key).
// https://date.nager.at/API
const COUNTRY = 'US';

// One request per year: the result is cached, so moving between days in the
// same year never calls the API again.
const cache = new Map();

export function getHolidays(year) {
  const key = `${year}-${COUNTRY}`;
  if (!cache.has(key)) {
    const request = fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/${COUNTRY}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Nager.Date error ${res.status}`);
        return res.json();
      })
      .then((list) => {
        // Map of "YYYY-MM-DD" -> "Thanksgiving Day". Only nationwide holidays
        // (global: true); state-only holidays are skipped.
        const byDate = new Map();
        for (const holiday of list) {
          if (!holiday.global) continue;
          const existing = byDate.get(holiday.date);
          byDate.set(holiday.date, existing ? `${existing} & ${holiday.name}` : holiday.name);
        }
        return byDate;
      })
      .catch((err) => {
        cache.delete(key); // allow a retry later instead of caching the failure
        throw err;
      });
    cache.set(key, request);
  }
  return cache.get(key);
}