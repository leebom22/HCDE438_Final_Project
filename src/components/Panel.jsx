import { useEffect, useRef } from 'react';
import { CloseIcon } from './Icons.jsx';

// On desktop this is a popover above the toolbar; on phones the same markup
// becomes a bottom sheet (see panels.css).
export default function Panel({ title, onClose, children, wide = false }) {
  const ref = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Focus the panel once when it opens, and close it with Escape.
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    const onKey = (event) => {
      if (event.key === 'Escape') onCloseRef.current();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <div className="sheet-backdrop" onClick={onClose} aria-hidden="true" />
      <section
        ref={ref}
        tabIndex={-1}
        className={`panel${wide ? ' panel--wide' : ''}`}
        role="dialog"
        aria-label={title}
      >
        <div className="panel__grabber" aria-hidden="true" />
        <header className="panel__header">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
            <CloseIcon width={20} height={20} />
          </button>
        </header>
        <div className="panel__body">{children}</div>
      </section>
    </>
  );
}