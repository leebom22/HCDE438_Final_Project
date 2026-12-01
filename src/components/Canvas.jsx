import { useRef } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import NoteCard from './NoteCard.jsx';
import { BOARD_HEIGHT, BOARD_WIDTH, itemWidth, topZ } from '../lib/board';

const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));

export default function Canvas({ board, update, scrollRef, loading, onDeleteNote }) {
  const boardRef = useRef(null);

  // PointerSensor covers mouse, touch and pen. The 4px threshold means a
  // simple click on the pin doesn't count as a drag.
  // KeyboardSensor: focus the pin, press Space, move with arrow keys, Space to drop.
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor)
  );

  // While dragging, dnd-kit only moves the note visually (CSS transform).
  // When the drag ends we save the new position into the board data,
  // keep it inside the board, and put the note on top of the others.
  const handleDragEnd = ({ active, delta }) => {
    if (!delta.x && !delta.y) return;
    const [kind, id] = String(active.id).split(':'); // "note:<id>"
    const key = kind === 'note' ? 'notes' : 'stickers';
    const el = boardRef.current;
    const maxW = el ? el.clientWidth : BOARD_WIDTH;
    const maxH = el ? el.clientHeight : BOARD_HEIGHT;

    update((b) => {
      const z = topZ(b) + 1;
      return {
        ...b,
        [key]: b[key].map((item) =>
          item.id !== id
            ? item
            : {
                ...item,
                x: Math.round(clamp(item.x + delta.x, 0, maxW - itemWidth(kind, item))),
                y: Math.round(clamp(item.y + delta.y, 0, maxH - 48)),
                z,
              }
        ),
      };
    });
  };

  // Returns a function that updates just one note inside the board.
  const changeNote = (id) => (updater) =>
    update((b) => ({ ...b, notes: b.notes.map((n) => (n.id === id ? updater(n) : n)) }));

  // Grow the board if a note sits past the default size, so it can still be
  // reached by scrolling on a phone.
  const contentRight = Math.max(0, ...board.notes.map((n) => n.x + itemWidth('note', n))) + 40;
  const contentBottom = Math.max(0, ...board.notes.map((n) => n.y + 260)) + 40;

  const isEmpty = !loading && board.notes.length === 0 && board.stickers.length === 0;

  return (
    <>
      <div className="canvas-scroll" ref={scrollRef}>
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <div
            ref={boardRef}
            className={`board bg-${board.background}${loading ? ' is-loading' : ''}`}
            style={{
              width: Math.max(BOARD_WIDTH, contentRight),
              height: Math.max(BOARD_HEIGHT, contentBottom),
            }}
          >
            {board.notes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onChange={changeNote(note.id)}
                onDelete={() => onDeleteNote(note)}
              />
            ))}
          </div>
        </DndContext>
      </div>

      {/* Sits over the visible part of the board, not at a fixed board position. */}
      {isEmpty && (
        <div className="board-empty">
          <p className="board-empty__title">Nothing pinned yet</p>
          <p>Add a to-do list or a quick note from the toolbar below.</p>
        </div>
      )}
    </>
  );
}