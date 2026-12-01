import { useOnline } from '../hooks/useOnline';

const LABELS = {
  loading: 'Loading…',
  saving: 'Saving…',
  saved: 'Saved',
  error: 'Not saved',
};

export default function SaveStatus({ status }) {
  const online = useOnline();
  const state = online ? status : 'offline';
  const label = online ? LABELS[status] : 'Offline';
  const title = online
    ? undefined
    : 'Your changes are kept on this device and will sync when you reconnect.';

  return (
    <p className={`save-status save-status--${state}`} aria-live="polite" title={title}>
      <span className="save-status__dot" aria-hidden="true" />
      {label}
    </p>
  );
}