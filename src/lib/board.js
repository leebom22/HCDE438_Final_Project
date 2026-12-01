import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

// ---------- constants ----------

// The canvas keeps the same coordinate system on every screen size.
// On small screens it simply scrolls instead of squishing notes together.
export const BOARD_WIDTH = 1200;
export const BOARD_HEIGHT = 760;

export const NOTE_WIDTHS = { s: 190, m: 250 };

export const NOTE_COLORS = [
  { id: 'butter', label: 'Butter', value: '#ffe27a' },
  { id: 'sky', label: 'Sky', value: '#9eeaf7' },
  { id: 'bubblegum', label: 'Bubblegum', value: '#ffa6e3' },
  { id: 'lime', label: 'Lime', value: '#bdf59a' },
  { id: 'apricot', label: 'Apricot', value: '#ffc493' },
  { id: 'lilac', label: 'Lilac', value: '#d6c6ff' },
];

export const BACKGROUNDS = [
  { id: 'cork', label: 'Cork' },
  { id: 'cream', label: 'Cream' },
  { id: 'grid', label: 'Graph paper' },
  { id: 'dots', label: 'Dot grid' },
  { id: 'mint', label: 'Mint felt' },
  { id: 'night', label: 'Chalkboard' },
];

export const QUICK_STICKERS = ['⭐', '💗', '🐱', '✅', '📌', '☕', '📚', '🌱', '🔥', '✨', '🎧', '🍀'];

// ---------- ids & helpers ----------

export function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function colorValue(colorId) {
  return (NOTE_COLORS.find((c) => c.id === colorId) ?? NOTE_COLORS[0]).value;
}

export function emptyBoard() {
  return { background: 'cork', notes: [], stickers: [] };
}

export function topZ(board) {
  const all = [...board.notes, ...board.stickers];
  return all.reduce((max, item) => Math.max(max, item.z ?? 0), 0);
}

export function itemWidth(kind, item) {
  return kind === 'note' ? NOTE_WIDTHS[item.size] ?? NOTE_WIDTHS.m : item.w ?? 110;
}

export function createNote(type, { x, y, z, color, title, items, text } = {}) {
  return {
    id: makeId(),
    type, // 'todo' | 'free'
    title: title ?? (type === 'todo' ? "Today's goals" : ''),
    text: text ?? '',
    items: type === 'todo' ? items ?? [{ id: makeId(), text: '', done: false }] : [],
    color: color ?? 'butter',
    size: 'm',
    x: x ?? 80,
    y: y ?? 80,
    z: z ?? 1,
  };
}

// Firestore data written by older versions (or by hand) may be missing
// fields, so every board goes through this before React sees it.
export function normalizeBoard(data) {
  const base = emptyBoard();
  if (!data) return base;
  return {
    background: BACKGROUNDS.some((b) => b.id === data.background) ? data.background : base.background,
    notes: Array.isArray(data.notes)
      ? data.notes.map((n) => ({
          ...createNote(n.type === 'todo' ? 'todo' : 'free'),
          ...n,
          items: Array.isArray(n.items) ? n.items : [],
        }))
      : [],
    stickers: Array.isArray(data.stickers) ? data.stickers : [],
  };
}

// ---------- Firestore ----------

function boardRef(uid, dateKey) {
  return doc(db, 'users', uid, 'boards', dateKey);
}

export async function loadBoard(uid, dateKey) {
  const snap = await getDoc(boardRef(uid, dateKey));
  return snap.exists() ? normalizeBoard(snap.data()) : emptyBoard();
}

export async function saveBoard(uid, dateKey, board) {
  await setDoc(boardRef(uid, dateKey), {
    background: board.background,
    notes: board.notes,
    stickers: board.stickers,
    updatedAt: serverTimestamp(),
  });
}