import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { CloseIcon, MinusIcon, PlusIcon } from './Icons.jsx';

const MIN_W = 48;
const MAX_W = 320;
const STEP = 24;

export default function StickerItem({ sticker, selected, onSelect, onChange, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `sticker:${sticker.id}`,
  });

  const style = {
    left: sticker.x,
    top: sticker.y,
    width: sticker.w,
    zIndex: isDragging ? 10000 : selected ? 9000 : sticker.z,
    transform: CSS.Translate.toString(transform),
  };

  const resize = (delta) =>
    onChange((s) => ({ ...s, w: Math.min(MAX_W, Math.max(MIN_W, s.w + delta)) }));

  // Buttons inside a draggable must not start a drag themselves.
  const stop = (event) => event.stopPropagation();

  return (
    <div
      ref={setNodeRef}
      className={`sticker${selected ? ' is-selected' : ''}${isDragging ? ' is-dragging' : ''}`}
      style={style}
      {...listeners}
      {...attributes}
      aria-label={`Sticker: ${sticker.title || sticker.emoji || 'sticker'}. Press space, then use the arrow keys to move.`}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(sticker.id);
      }}
    >
      {sticker.kind === 'emoji' ? (
        <span className="sticker__emoji" style={{ fontSize: sticker.w * 0.82 }} aria-hidden="true">
          {sticker.emoji}
        </span>
      ) : (
        <img src={sticker.url} alt="" draggable={false} loading="lazy" />
      )}

      {selected && !isDragging && (
        <div
          className={`sticker__controls${sticker.y < 56 ? ' sticker__controls--below' : ''}`}
          onPointerDown={stop}
          onKeyDown={stop}
          onClick={stop}
        >
          <button type="button" aria-label="Make sticker smaller" onClick={() => resize(-STEP)}>
            <MinusIcon width={16} height={16} />
          </button>
          <button type="button" aria-label="Make sticker bigger" onClick={() => resize(STEP)}>
            <PlusIcon width={16} height={16} />
          </button>
          <button type="button" aria-label="Remove sticker" onClick={onDelete}>
            <CloseIcon width={16} height={16} />
          </button>
        </div>
      )}
    </div>
  );
}