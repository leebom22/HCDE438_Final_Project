import { useState } from 'react';
import Panel from '../components/Panel.jsx';
import { NOTE_COLORS } from '../lib/board';

export default function NotePanel({ onAdd, onClose }) {
  const [color, setColor] = useState('butter');
  const bg = NOTE_COLORS.find((c) => c.id === color).value;

  return (
    <Panel title="Pin a note" onClose={onClose}>
      <div className="note-choices">
        <button type="button" className="note-choice" style={{ '--note-bg': bg }} onClick={() => onAdd('todo', color)}>
          <span className="note-choice__preview" aria-hidden="true">
            <span className="mini-check is-done" />
            <span className="mini-line" />
            <span className="mini-check" />
            <span className="mini-line mini-line--short" />
          </span>
          <span className="note-choice__name">To-do list</span>
          <span className="note-choice__hint">Checkboxes for tasks</span>
        </button>
        <button type="button" className="note-choice" style={{ '--note-bg': bg }} onClick={() => onAdd('free', color)}>
          <span className="note-choice__preview note-choice__preview--free" aria-hidden="true">
            Call the advisor before 3pm
          </span>
          <span className="note-choice__name">Freeform note</span>
          <span className="note-choice__hint">A short reminder</span>
        </button>
      </div>
      <p className="field__label">Color</p>
      <div className="swatches swatches--large">
        {NOTE_COLORS.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`swatch${c.id === color ? ' is-active' : ''}`}
            style={{ background: c.value }}
            aria-label={c.label}
            aria-pressed={c.id === color}
            onClick={() => setColor(c.id)}
          />
        ))}
      </div>
    </Panel>
  );
}