import PinIcon from './PinIcon.jsx';

export default function StatusScreen({ title, children, loading = false }) {
  return (
    <main className="status-screen">
      <div className="status-card" aria-live="polite">
        <PinIcon className={loading ? 'status-pin is-bobbing' : 'status-pin'} />
        <h1>{title}</h1>
        {children}
      </div>
    </main>
  );
}