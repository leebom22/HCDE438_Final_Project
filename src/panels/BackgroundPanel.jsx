import Panel from '../components/Panel.jsx';
import { BACKGROUNDS } from '../lib/board';

export default function BackgroundPanel({ current, onPick, onClose }) {
  return (
    <Panel title="Board background" onClose={onClose}>
      <div className="bg-options">
        {BACKGROUNDS.map((bg) => (
          <button
            key={bg.id}
            type="button"
            className={`bg-tile${bg.id === current ? ' is-active' : ''}`}
            aria-pressed={bg.id === current}
            onClick={() => onPick(bg.id)}
          >
            <span className={`bg-tile__swatch bg-${bg.id}`} aria-hidden="true" />
            <span>{bg.label}</span>
          </button>
        ))}
      </div>
    </Panel>
  );
}