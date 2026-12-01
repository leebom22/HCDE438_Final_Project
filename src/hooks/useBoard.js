import { useCallback, useEffect, useRef, useState } from 'react';
import { emptyBoard, loadBoard, saveBoard } from '../lib/board';

const SAVE_DELAY_MS = 700;

/**
 * Loads the board for one date and saves it automatically.
 *
 * status: 'loading' | 'saving' | 'saved' | 'error'
 *
 * Every change schedules a save 0.7s later, so dragging a note or typing a
 * sentence becomes one Firestore write instead of dozens. When the date
 * changes (or the tab is hidden) any pending save is written immediately,
 * to the date it belongs to.
 */
export function useBoard(uid, dateKey) {
  const [board, setBoard] = useState(null);
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');

  const pendingRef = useRef(null); // { uid, dateKey, board }
  const timerRef = useRef(null);

  const flush = useCallback(() => {
    clearTimeout(timerRef.current);
    timerRef.current = null;
    const pending = pendingRef.current;
    if (!pending) {
      setStatus((s) => (s === 'saving' ? 'saved' : s));
      return;
    }
    pendingRef.current = null;
    saveBoard(pending.uid, pending.dateKey, pending.board)
      .then(() => {
        if (!pendingRef.current) setStatus((s) => (s === 'loading' ? s : 'saved'));
      })
      .catch((err) => {
        console.error('Save failed', err);
        setErrorMessage(
          err.code === 'permission-denied'
            ? 'Firestore blocked the save. Check your security rules.'
            : 'Changes could not be saved. They will retry on your next edit.'
        );
        setStatus('error');
      });
  }, []);

  // Load whenever the user or date changes.
  useEffect(() => {
    if (!uid) return undefined;
    let cancelled = false;
    setBoard(null);
    setStatus('loading');
    setErrorMessage('');

    loadBoard(uid, dateKey)
      .then((loaded) => {
        if (cancelled) return;
        setBoard(loaded);
        setStatus('saved');
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('Load failed', err);
        setBoard(emptyBoard());
        setErrorMessage(
          err.code === 'permission-denied'
            ? 'Firestore blocked this board. Check your security rules.'
            : 'This board could not be loaded. Check your connection.'
        );
        setStatus('error');
      });

    return () => {
      cancelled = true;
      flush(); // write the previous date's pending changes before switching
    };
  }, [uid, dateKey, flush]);

  // Save right away when the tab is hidden or closed (important on phones).
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    const onBeforeUnload = (event) => {
      if (pendingRef.current) {
        flush();
        event.preventDefault();
      }
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, [flush]);

  const update = useCallback(
    (updater) => {
      setBoard((prev) => {
        if (!prev) return prev;
        const next = typeof updater === 'function' ? updater(prev) : updater;
        if (next !== prev) pendingRef.current = { uid, dateKey, board: next };
        return next;
      });
      clearTimeout(timerRef.current);
      setStatus('saving');
      timerRef.current = setTimeout(flush, SAVE_DELAY_MS);
    },
    [uid, dateKey, flush]
  );

  return { board, update, status, errorMessage };
}