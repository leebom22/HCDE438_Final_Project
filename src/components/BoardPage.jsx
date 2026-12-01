import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Canvas from './Canvas.jsx';
import Toolbar from './Toolbar.jsx';
import Toast from './Toast.jsx';
import SaveStatus from './SaveStatus.jsx';
import PinIcon from './PinIcon.jsx';
import { ArrowLeft, ArrowRight } from './Icons.jsx';
import NotePanel from '../panels/NotePanel.jsx';
import StickerPanel from '../panels/StickerPanel.jsx';
import DatePanel from '../panels/DatePanel.jsx';
import BackgroundPanel from '../panels/BackgroundPanel.jsx';
import SettingsPanel from '../panels/SettingsPanel.jsx';
import { useHoliday } from '../hooks/useHoliday';
import { useAuth } from '../hooks/useAuth.jsx';
import { useBoard } from '../hooks/useBoard';
import { NOTE_WIDTHS, createNote, emptyBoard, itemWidth, loadBoard, makeId, topZ } from '../lib/board';
import { addDays, formatLongDate, formatShortDate, todayKey } from '../lib/dates';

const jitter = (range) => Math.round((Math.random() - 0.5) * range);

export default function BoardPage({ dateKey }) {
  const navigate = useNavigate();
  const holiday = useHoliday(dateKey);
  const { user, connectGoogle, signOutUser } = useAuth();
  const { board: loadedBoard, update, status, errorMessage } = useBoard(user.uid, dateKey);
  // While a date is loading there is no board yet; show an empty one meanwhile.
  const board = loadedBoard ?? emptyBoard();

  const [openPanel, setOpenPanel] = useState(null); // 'note' | 'sticker' | ... | null
  const [selectedStickerId, setSelectedStickerId] = useState(null);
  const [toast, setToast] = useState(null);
  const scrollRef = useRef(null);

  const isToday = dateKey === todayKey();

  const notify = useCallback((message, action) => setToast({ id: makeId(), message, action }), []);
  const dismissToast = useCallback(() => setToast(null), []);
  const closePanel = useCallback(() => setOpenPanel(null), []);
  const togglePanel = (id) => setOpenPanel((current) => (current === id ? null : id));

  const goTo = (key) => {
    setSelectedStickerId(null);
    setToast(null); // an "Undo" must never apply to a different day
    navigate(`/board/${key}`);
  };

  // Place new things in an empty area of the part of the board that is
  // visible right now; if there is no free space, drop them in the middle.
  const visibleSpot = (width, height = 190) => {
    const el = scrollRef.current;
    if (!el) return { x: 80, y: 80 };
    const left = el.scrollLeft;
    const top = el.scrollTop;
    const taken = [
      ...board.notes.map((n) => ({ x: n.x, y: n.y, w: itemWidth('note', n), h: 200 })),
      ...board.stickers.map((s) => ({ x: s.x, y: s.y, w: s.w, h: s.w })),
    ];
    const overlaps = (x, y) =>
      taken.some((r) => x < r.x + r.w + 12 && x + width + 12 > r.x && y < r.y + r.h + 12 && y + height + 12 > r.y);

    const STEP = 30;
    // leave room for the pin at the top and the toolbar at the bottom
    for (let y = top + 36; y + height <= top + el.clientHeight - 100; y += STEP) {
      for (let x = left + 28; x + width <= left + el.clientWidth - 20; x += STEP) {
        if (!overlaps(x, y)) return { x: Math.round(x), y: Math.round(y) };
      }
    }
    const x = left + el.clientWidth / 2 - width / 2 + jitter(80);
    const y = top + el.clientHeight / 2 - height / 2 - 40 + jitter(60);
    return { x: Math.max(16, Math.round(x)), y: Math.max(16, Math.round(y)) };
  };

  const addNote = (type, color) => {
    const spot = visibleSpot(NOTE_WIDTHS.m);
    update((b) => ({ ...b, notes: [...b.notes, createNote(type, { ...spot, color, z: topZ(b) + 1 })] }));
    closePanel();
  };

  const addSticker = (data) => {
    const w = data.kind === 'emoji' ? 72 : 120;
    const spot = visibleSpot(w, w);
    const sticker = {
      id: makeId(),
      kind: data.kind, // 'emoji' | 'giphy'
      emoji: data.emoji ?? null,
      giphyId: data.giphyId ?? null,
      url: data.url ?? null,
      title: data.title ?? data.emoji ?? 'Sticker',
      w,
      ...spot,
    };
    update((b) => ({ ...b, stickers: [...b.stickers, { ...sticker, z: topZ(b) + 1 }] }));
    setSelectedStickerId(sticker.id); // show its resize/remove controls right away
    closePanel();
  };

  const deleteSticker = useCallback(
    (sticker) => {
      update((b) => ({ ...b, stickers: b.stickers.filter((s) => s.id !== sticker.id) }));
      setSelectedStickerId(null);
      notify('Sticker removed.', {
        label: 'Undo',
        run: () => update((b) => ({ ...b, stickers: [...b.stickers, sticker] })),
      });
    },
    [update, notify]
  );

  // Stretch goal: copy yesterday's unchecked items into a new to-do note.
  const carryOver = async () => {
    const yesterdayKey = addDays(dateKey, -1);
    try {
      const yesterday = await loadBoard(user.uid, yesterdayKey);
      const unfinished = yesterday.notes
        .filter((n) => n.type === 'todo')
        .flatMap((n) => n.items)
        .filter((item) => !item.done && item.text.trim());
      if (unfinished.length === 0) {
        notify(`Nothing left unchecked on ${formatShortDate(yesterdayKey)}.`);
        return;
      }
      const spot = visibleSpot(NOTE_WIDTHS.m);
      update((b) => ({
        ...b,
        notes: [
          ...b.notes,
          createNote('todo', {
            ...spot,
            z: topZ(b) + 1,
            color: 'apricot',
            title: 'From yesterday',
            items: unfinished.map((item) => ({ id: makeId(), text: item.text, done: false })),
          }),
        ],
      }));
      closePanel();
      notify(`Brought over ${unfinished.length} unfinished ${unfinished.length === 1 ? 'to-do' : 'to-dos'}.`);
    } catch (err) {
      console.error(err);
      notify("Yesterday's board couldn't be opened. Check your connection.");
    }
  };

  // Delete removes the selected sticker; Escape clears the selection.
  useEffect(() => {
    const onKey = (event) => {
      const typing = event.target.closest?.('input, textarea, [contenteditable="true"]');
      if (typing || !selectedStickerId || !loadedBoard) return;
      if (event.key === 'Delete' || event.key === 'Backspace') {
        const sticker = loadedBoard.stickers.find((s) => s.id === selectedStickerId);
        if (sticker) {
          event.preventDefault();
          deleteSticker(sticker);
        }
      } else if (event.key === 'Escape') {
        setSelectedStickerId(null);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selectedStickerId, loadedBoard, deleteSticker]);

  const deleteNote = (note) => {
    update((b) => ({ ...b, notes: b.notes.filter((n) => n.id !== note.id) }));
    notify('Note removed.', {
      label: 'Undo',
      run: () => update((b) => ({ ...b, notes: [...b.notes, note] })),
    });
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand" aria-hidden="true">
          <PinIcon className="brand__pin" />
          <span>Daily Corkboard</span>
        </div>

        <nav className="date-nav" aria-label="Change date">
          <button
            type="button"
            className="round-btn"
            aria-label={`Previous day, ${formatLongDate(addDays(dateKey, -1))}`}
            onClick={() => goTo(addDays(dateKey, -1))}
          >
            <ArrowLeft />
          </button>
          <h1 className="date-title">
            <button type="button" onClick={() => togglePanel('date')} aria-label="Pick a date">
              <time dateTime={dateKey}>{formatLongDate(dateKey)}</time>
            </button>
          </h1>
          <button
            type="button"
            className="round-btn"
            aria-label={`Next day, ${formatLongDate(addDays(dateKey, 1))}`}
            onClick={() => goTo(addDays(dateKey, 1))}
          >
            <ArrowRight />
          </button>
          {holiday && <p className="holiday-tag">{holiday}</p>}
        </nav>

        <div className="topbar__end">
          {!isToday && (
            <button type="button" className="chip chip--today" onClick={() => goTo(todayKey())}>
              Back to today
            </button>
          )}
          <SaveStatus status={status} />
        </div>
      </header>

      {status === 'error' && errorMessage && (
        <p className="banner" role="alert">
          {errorMessage}
        </p>
      )}

      <main className="stage">
        <Canvas
          board={board}
          update={update}
          scrollRef={scrollRef}
          loading={status === 'loading'}
          selectedStickerId={selectedStickerId}
          setSelectedStickerId={setSelectedStickerId}
          onDeleteNote={deleteNote}
          onDeleteSticker={deleteSticker}
        />

        <Toolbar openPanel={openPanel} onToggle={togglePanel} />

        {openPanel === 'note' && <NotePanel onAdd={addNote} onClose={closePanel} />}
        {openPanel === 'sticker' && <StickerPanel onAdd={addSticker} onClose={closePanel} />}
        {openPanel === 'date' && (
          <DatePanel
            dateKey={dateKey}
            onPick={(key) => {
              goTo(key);
              closePanel();
            }}
            onClose={closePanel}
          />
        )}
        {openPanel === 'background' && (
          <BackgroundPanel
            current={board.background}
            onPick={(background) => update((b) => ({ ...b, background }))}
            onClose={closePanel}
          />
        )}
        {openPanel === 'settings' && (
          <SettingsPanel
            user={user}
            onCarryOver={carryOver}
            connectGoogle={connectGoogle}
            signOutUser={signOutUser}
            notify={notify}
            onClose={closePanel}
          />
        )}

        <Toast toast={toast} onDismiss={dismissToast} />
      </main>
    </div>
  );
}