const API_KEY = import.meta.env.VITE_GIPHY_API_KEY;
const BASE = 'https://api.giphy.com/v1/stickers';

export const isGiphyConfigured = Boolean(API_KEY);

// GIPHY asks apps to call the API from the client, so the key lives in
// .env.local. New keys are rate limited, so the search box waits until the
// user stops typing before calling this.
export async function fetchStickers(query, { signal } = {}) {
  const params = new URLSearchParams({ api_key: API_KEY, limit: '24', rating: 'g' });
  const trimmed = query.trim();
  if (trimmed) params.set('q', trimmed);
  const endpoint = trimmed ? 'search' : 'trending';

  const res = await fetch(`${BASE}/${endpoint}?${params}`, { signal });
  if (res.status === 429) throw new Error('rate-limit');
  if (!res.ok) throw new Error(`GIPHY error ${res.status}`);
  const json = await res.json();

  return (json.data ?? [])
    .map((item) => {
      const preview = item.images?.fixed_width_small ?? item.images?.fixed_width;
      const full = item.images?.fixed_width ?? item.images?.original;
      if (!preview?.url || !full?.url) return null;
      return {
        giphyId: item.id,
        title: item.title || 'Sticker',
        previewUrl: preview.url,
        url: full.url,
        ratio: Number(full.height) / Number(full.width) || 1,
      };
    })
    .filter(Boolean);
}