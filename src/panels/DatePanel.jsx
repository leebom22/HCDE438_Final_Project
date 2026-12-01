import Panel from '../components/Panel.jsx';
import { addDays, formatShortDate, isValidDateKey, todayKey } from '../lib/dates';

export default function DatePanel({ dateKey, onPick, onClose }) {
  const today = todayKey();
  const shortcuts = [
    ['Yesterday', addDays(today, -1)],
    ['Today', today],
    ['Tomorrow', addDays(today, 1)],
  ];

  return (
    <Panel title="Go to a date" onClose={onClose}>
      <label className="field">
        <span className="field__label">Date</span>
        <input
          type="date"
          value={dateKey}
          onChange={(e) => isValidDateKey(e.target.value) && onPick(e.target.value)}
        />
      </label>
      <div className="chip-row">
        {shortcuts.map(([label, key]) => (
          <button
            key={label}
            type="button"
            className={`chip${key === dateKey ? ' is-active' : ''}`}
            onClick={() => onPick(key)}
          >
            {label}
            <span className="chip__sub">{formatShortDate(key)}</span>
          </button>
        ))}
      </div>
    </Panel>
  );
}