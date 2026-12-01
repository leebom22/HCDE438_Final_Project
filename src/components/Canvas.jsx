import NoteCard from './NoteCard.jsx';
import { BOARD_HEIGHT, BOARD_WIDTH, itemWidth } from '../lib/board';

export default function Canvas({ board, update, scrollRef, onDeleteNote }) {
  // Returns a function that updates just one note inside the board.
  const changeNote = (id) => (updater) =>
    update((b) => ({ ...b, notes: b.notes.map((n) => (n.id === id ? updater(n) : n)) }));

  // Grow the board if a note sits past the default size, so it can still be
  // reached by scrolling on a phone.
  const contentRight = Math.max(0, ...board.notes.map((n) => n.x + itemWidth('note', n))) + 40;
  const contentBottom = Math.max(0, ...board.notes.map((n) => n.y + 260)) + 40;

  const isEmpty = board.notes.length === 0 && board.stickers.length === 0;

  return (
    <>
      <div className="canvas-scroll" ref={scrollRef}>
        <div
          className={`board bg-${board.background}`}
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