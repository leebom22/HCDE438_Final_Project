// Dates are stored as local "YYYY-MM-DD" keys.
// We never use toISOString() here: it converts to UTC, which in Seattle
// turns every evening after 4pm into "tomorrow".

const pad = (n) => String(n).padStart(2, '0');

export function toDateKey(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayKey() {
  return toDateKey(new Date());
}

export function parseDateKey(key) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key ?? '');
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return toDateKey(date) === key ? date : null;
}

export function isValidDateKey(key) {
  return parseDateKey(key) !== null;
}

export function addDays(key, amount) {
  const date = parseDateKey(key) ?? new Date();
  date.setDate(date.getDate() + amount);
  return toDateKey(date);
}

export function formatLongDate(key) {
  const date = parseDateKey(key);
  if (!date) return '';
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(key) {
  const date = parseDateKey(key);
  if (!date) return '';
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}