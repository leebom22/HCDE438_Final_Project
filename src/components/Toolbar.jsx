import { CalendarIcon, GearIcon, NoteIcon, PaletteIcon, SmileIcon } from './Icons.jsx';

const TOOLS = [
  { id: 'date', label: 'Pick a date', Icon: CalendarIcon },
  { id: 'note', label: 'Add a note', Icon: NoteIcon },
  { id: 'sticker', label: 'Add a sticker', Icon: SmileIcon },
  { id: 'background', label: 'Change background', Icon: PaletteIcon },
];

export default function Toolbar({ openPanel, onToggle }) {
  return (
    <div className="toolbar-wrap">
      <nav className="toolbar" aria-label="Board tools">
        {TOOLS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className={`tool${openPanel === id ? ' is-active' : ''}`}
            aria-label={label}
            title={label}
            aria-pressed={openPanel === id}
            onClick={() => onToggle(id)}
          >
            <Icon />
          </button>
        ))}
      </nav>
      <button
        type="button"
        className={`tool tool--solo${openPanel === 'settings' ? ' is-active' : ''}`}
        aria-label="Settings"
        title="Settings"
        aria-pressed={openPanel === 'settings'}
        onClick={() => onToggle('settings')}
      >
        <GearIcon />
      </button>
    </div>
  );
}