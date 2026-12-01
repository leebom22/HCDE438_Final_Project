import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import PinIcon from './PinIcon.jsx';
import { CloseIcon, DotsIcon, PlusIcon } from './Icons.jsx';
import { NOTE_COLORS, colorValue, makeId } from '../lib/board';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';

export default function NoteCard({ note, onChange, onDelete }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, isDragging } =
    useDraggable({ id: `note:${note.id}` });  
  const rootRef = useRef(null);
  const textRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [focusItemId, setFocusItemId] = useState(null);
  // dnd-kit needs the note element, and we need it too (for focus and menus).
  const setRefs = (el) => {
    setNodeRef(el);
    rootRef.current = el;
  };    
  // Close the menu when clicking anywhere else.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const close = (event) => {
      if (!rootRef.current?.querySelector('.note-menu-wrap')?.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const onKey = (event) => event.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  // Move the cursor into a newly added to-do line.
  useEffect(() => {
    if (!focusItemId) return;
    rootRef.current?.querySelector(`[data-item-id="${focusItemId}"]`)?.focus();
    setFocusItemId(null);
  }, [focusItemId, note.items]);

  // Grow the freeform text area with its content.
  useLayoutEffect(() => {
    const el = textRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [note.text, note.size, note.type]);

  const updateItem = (itemId, patch) =>
    onChange((n) => ({
      ...n,
      items: n.items.map((item) => (item.id === itemId ? { ...item, ...patch } : item)),
    }));

  const addItemAfter = (index) => {
    const newItem = { id: makeId(), text: '', done: false };
    onChange((n) => {
      const items = [...n.items];
      items.splice(index + 1, 0, newItem);
      return { ...n, items };
    });
    setFocusItemId(newItem.id);
  };

  const removeItem = (index) => {
    const previous = note.items[index - 1] ?? note.items[index + 1];
    onChange((n) => ({ ...n, items: n.items.filter((_, i) => i !== index) }));
    if (previous) setFocusItemId(previous.id);
  };

  const convertType = () => {
    if (note.type === 'todo') {
      onChange((n) => ({
        ...n,
        type: 'free',
        text: n.items.map((i) => i.text).filter(Boolean).join('\n'),
        items: [],
      }));
    } else {
      const lines = note.text.split('\n').map((t) => t.trim()).filter(Boolean);
      onChange((n) => ({
        ...n,
        type: 'todo',
        items: (lines.length ? lines : ['']).map((text) => ({ id: makeId(), text, done: false })),
        text: '',
      }));
    }
    setMenuOpen(false);
  };

  const done = note.items.filter((i) => i.done).length;

  const style = {
    left: note.x,
    top: note.y,
    zIndex: isDragging ? 10000 : menuOpen ? 9500 : note.z, // keep an open menu above other notes
    transform: CSS.Translate.toString(transform), // follows the pointer while dragging
    '--note-bg': colorValue(note.color),
  };

  return (
    <article
      ref={setRefs}
      className={`note note--${note.size}${isDragging ? ' is-dragging' : ''}`}
      style={style}
      aria-label={note.title || (note.type === 'todo' ? 'To-do note' : 'Note')}
    >
      {/* The pin is the drag handle: only it starts a drag, so typing never moves the note. */}
      <button
        ref={setActivatorNodeRef}
        type="button"
        className="note__pin"
        aria-label={`Move ${note.title || 'note'}. Press space, then use the arrow keys.`}
        title="Drag to move"
        {...listeners}
        {...attributes}
      >
        <PinIcon />
      </button>

      <header className="note__header">
        <input
          className="note__title"
          value={note.title}
          placeholder={note.type === 'todo' ? 'To-do' : 'Note'}
          maxLength={40}
          aria-label="Note title"
          onChange={(e) => onChange((n) => ({ ...n, title: e.target.value }))}
        />
        {note.type === 'todo' && note.items.length > 0 && (
          <span className="note__count" aria-label={`${done} of ${note.items.length} done`}>
            {done}/{note.items.length}
          </span>
        )}
        <div className="note-menu-wrap">
          <button
            type="button"
            className="icon-btn icon-btn--small"
            aria-label="Note options"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <DotsIcon width={18} height={18} />
          </button>
          {menuOpen && (
            <div className="note-menu" role="menu">
              <p className="note-menu__label">Color</p>
              <div className="swatches">
                {NOTE_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`swatch${c.id === note.color ? ' is-active' : ''}`}
                    style={{ background: c.value }}
                    aria-label={c.label}
                    aria-pressed={c.id === note.color}
                    onClick={() => onChange((n) => ({ ...n, color: c.id }))}
                  />
                ))}
              </div>
              <p className="note-menu__label">Size</p>
              <div className="segmented">
                {[
                  ['s', 'Small'],
                  ['m', 'Medium'],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={note.size === id}
                    className={note.size === id ? 'is-active' : ''}
                    onClick={() => onChange((n) => ({ ...n, size: id }))}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button type="button" className="note-menu__action" onClick={convertType}>
                {note.type === 'todo' ? 'Turn into a freeform note' : 'Turn into a to-do list'}
              </button>
            </div>
          )}
        </div>
        <button
          type="button"
          className="icon-btn icon-btn--small"
          aria-label="Delete note"
          onClick={onDelete}
        >
          <CloseIcon width={18} height={18} />
        </button>
      </header>

      {note.type === 'todo' ? (
        <div className="note__body">
          <ul className="todo">
            {note.items.map((item, index) => (
              <li key={item.id} className={item.done ? 'is-done' : ''}>
                <input
                  type="checkbox"
                  checked={item.done}
                  aria-label={`Mark "${item.text || 'item'}" done`}
                  onChange={(e) => updateItem(item.id, { done: e.target.checked })}
                />
                <input
                  className="todo__text"
                  value={item.text}
                  placeholder="Something to do"
                  data-item-id={item.id}
                  aria-label="To-do text"
                  onChange={(e) => updateItem(item.id, { text: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addItemAfter(index);
                    } else if (e.key === 'Backspace' && item.text === '' && note.items.length > 1) {
                      e.preventDefault();
                      removeItem(index);
                    }
                  }}
                />
              </li>
            ))}
          </ul>
          <button type="button" className="todo__add" onClick={() => addItemAfter(note.items.length - 1)}>
            <PlusIcon width={16} height={16} /> Add item
          </button>
        </div>
      ) : (
        <div className="note__body">
          <textarea
            ref={textRef}
            className="note__text"
            value={note.text}
            placeholder="Write a quick reminder…"
            rows={3}
            aria-label="Note text"
            onChange={(e) => onChange((n) => ({ ...n, text: e.target.value }))}
          />
        </div>
      )}
    </article>
  );
}