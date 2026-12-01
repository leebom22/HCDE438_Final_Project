import { useRef } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import NoteCard from './NoteCard.jsx';
import StickerItem from './StickerItem.jsx';
import { BOARD_HEIGHT, BOARD_WIDTH, itemWidth, topZ } from '../lib/board';

const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));

export default function Canvas({
  board,
  update,
  scrollRef,
  selectedStickerId,
  setSelectedStickerId,
  onDeleteNote,
  onDeleteSticker,
  loading,
}) {
  const boardRef = useRef(null);

  // A 4px threshold lets a tap on a sticker select it instead of dragging it.
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor)
  );

  const handleDragEnd = ({ active, delta }) => {
    if (!delta.x && !delta.y) return;
    const [kind, id] = String(active.id).split(':');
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

  const changeNote = (id) => (updater) =>
    update((b) => ({ ...b, notes: b.notes.map((n) => (n.id === id ? updater(n) : n)) }));

  const changeSticker = (id) => (updater) =>
    update((b) => ({ ...b, stickers: b.stickers.map((s) => (s.id === id ? updater(s) : s)) }));

  // Grow the board if something sits past the default size (e.g. placed on a
  // very wide monitor), so it can still be reached by scrolling on a phone.
  const contentRight = board
    ? Math.max(
        0,
        ...board.notes.map((n) => n.x + itemWidth('note', n)),
        ...board.stickers.map((s) => s.x + s.w)
      ) + 40
    : 0;
  const contentBottom = board
    ? Math.max(0, ...board.notes.map((n) => n.y + 260), ...board.stickers.map((s) => s.y + s.w)) + 40
    : 0;

  const isEmpty = !loading && board && board.notes.length === 0 && board.stickers.length === 0;

  return (
    <>
      <div className="canvas-scroll" ref={scrollRef}>
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <div
            ref={boardRef}
            className={`board bg-${board?.background ?? 'cork'}${loading ? ' is-loading' : ''}`}
            style={{
              width: Math.max(BOARD_WIDTH, contentRight),
              height: Math.max(BOARD_HEIGHT, contentBottom),
            }}
            onPointerDown={(event) => {
              // clicking empty board space deselects the sticker
              if (event.target === event.currentTarget) setSelectedStickerId(null);
            }}
          >
            {board?.notes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onChange={changeNote(note.id)}
                onDelete={() => onDeleteNote(note)}
              />
            ))}

            {board?.stickers.map((sticker) => (
              <StickerItem
                key={sticker.id}
                sticker={sticker}
                selected={selectedStickerId === sticker.id}
                onSelect={setSelectedStickerId}
                onChange={changeSticker(sticker.id)}
                onDelete={() => onDeleteSticker(sticker)}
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