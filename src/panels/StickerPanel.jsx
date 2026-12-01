import { useEffect, useState } from 'react';
import Panel from '../components/Panel.jsx';
import { SearchIcon } from '../components/Icons.jsx';
import { QUICK_STICKERS } from '../lib/board';
import { fetchStickers, isGiphyConfigured } from '../lib/giphy';

export default function StickerPanel({ onAdd, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [state, setState] = useState(isGiphyConfigured ? 'loading' : 'no-key');

  useEffect(() => {
    if (!isGiphyConfigured) return undefined;
    const controller = new AbortController();
    // Wait until typing pauses so each search costs one API call.
    const timer = setTimeout(
      () => {
        setState('loading');
        fetchStickers(query, { signal: controller.signal })
          .then((stickers) => {
            setResults(stickers);
            setState('ready');
          })
          .catch((err) => {
            if (err.name === 'AbortError') return;
            setState(err.message === 'rate-limit' ? 'rate-limit' : 'error');
          });
      },
      query ? 450 : 0
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return (
    <Panel title="Add a sticker" onClose={onClose} wide>
      <p className="field__label">Quick stickers</p>
      <div className="quick-stickers">
        {QUICK_STICKERS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            className="quick-sticker"
            aria-label={`Add ${emoji} sticker`}
            onClick={() => onAdd({ kind: 'emoji', emoji })}
          >
            {emoji}
          </button>
        ))}
      </div>

      <label className="search">
        <SearchIcon width={18} height={18} />
        <span className="visually-hidden">Search GIPHY stickers</span>
        <input
          type="search"
          value={query}
          placeholder="Search GIPHY stickers (cat, coffee, study…)"
          disabled={!isGiphyConfigured}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>

      <div className="giphy-results" aria-busy={state === 'loading'}>
        {state === 'no-key' && (
          <p className="panel-note">
            Add <code>VITE_GIPHY_API_KEY</code> to <code>.env.local</code> to search GIPHY. Quick
            stickers work without it.
          </p>
        )}
        {state === 'rate-limit' && (
          <p className="panel-note">
            GIPHY's hourly limit for this key was reached. Quick stickers still work; try search again later.
          </p>
        )}
        {state === 'error' && <p className="panel-note">GIPHY didn't respond. Check your connection and try again.</p>}
        {state === 'ready' && results.length === 0 && (
          <p className="panel-note">No stickers for "{query}". Try a simpler word.</p>
        )}
        {state === 'loading' && results.length === 0 && <p className="panel-note">Loading stickers…</p>}

        {results.length > 0 && state !== 'no-key' && (
          <ul className={`giphy-grid${state === 'loading' ? ' is-stale' : ''}`}>
            {results.map((s) => (
              <li key={s.giphyId}>
                <button type="button" aria-label={`Add sticker: ${s.title}`} onClick={() => onAdd({ kind: 'giphy', ...s })}>
                  <img src={s.previewUrl} alt="" loading="lazy" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {isGiphyConfigured && <p className="giphy-credit">Powered by GIPHY</p>}
    </Panel>
  );
}