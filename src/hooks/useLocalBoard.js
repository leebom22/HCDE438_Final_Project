import { useCallback, useState } from 'react';
import { emptyBoard } from '../lib/board';

// Temporary: keeps one board per date in memory (lost on refresh).
// In step 4 this file is replaced by useBoard, which saves to Firestore
// with the same { board, update } shape, so components don't change.
export function useLocalBoard(dateKey) {
  const [boards, setBoards] = useState({});
  const board = boards[dateKey] ?? emptyBoard();

  // update(b => newBoard): always build a NEW object, never mutate the old one.
  const update = useCallback(
    (updater) => {
      setBoards((prev) => {
        const current = prev[dateKey] ?? emptyBoard();
        const next = typeof updater === 'function' ? updater(current) : updater;
        return { ...prev, [dateKey]: next };
      });
    },
    [dateKey]
  );

  return { board, update };
}