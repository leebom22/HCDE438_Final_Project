import { useState } from 'react';
import Panel from '../components/Panel.jsx';

export default function SettingsPanel({ user, onCarryOver, connectGoogle, signOutUser, notify, onClose }) {
  const [busy, setBusy] = useState('');

  const run = async (name, task) => {
    setBusy(name);
    try {
      await task();
    } finally {
      setBusy('');
    }
  };

  const handleGoogle = () =>
    run('google', async () => {
      try {
        const result = await connectGoogle();
        notify(
          result === 'switched'
            ? 'Switched to the boards saved in your Google account.'
            : 'Google account connected. Your boards now sync across devices.'
        );
      } catch (err) {
        if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request') return;
        if (err.code === 'auth/operation-not-allowed') {
          notify('Google sign-in is off. Turn it on in Firebase console → Authentication.');
          return;
        }
        notify(`Google sign-in failed: ${err.code ?? err.message}`);
      }
    });

  return (
    <Panel title="Settings" onClose={onClose}>
      <section className="settings-section">
        <h3>Unfinished to-dos</h3>
        <p className="panel-note">Copy every unchecked item from yesterday's board onto this day.</p>
        <button
          type="button"
          className="btn"
          disabled={busy === 'carry'}
          onClick={() => run('carry', onCarryOver)}
        >
          {busy === 'carry' ? 'Bringing them over…' : "Bring over yesterday's to-dos"}
        </button>
      </section>

      <section className="settings-section">
        <h3>Account</h3>
        {user.isAnonymous ? (
          <>
            <p className="panel-note">
              You're using a guest board saved in this browser. Connect Google to keep your boards
              and open them on other devices.
            </p>
            <button type="button" className="btn" disabled={busy === 'google'} onClick={handleGoogle}>
              {busy === 'google' ? 'Connecting…' : 'Connect Google account'}
            </button>
          </>
        ) : (
          <>
            <p className="panel-note">
              Signed in as <strong>{user.email ?? user.displayName}</strong>. Your boards sync across devices.
            </p>
            <button type="button" className="btn btn--quiet" onClick={() => run('signout', signOutUser)}>
              Sign out
            </button>
          </>
        )}
      </section>

      <section className="settings-section">
        <h3>Tips</h3>
        <ul className="tips">
          <li>Drag a note by its pin. With a keyboard, focus the pin, press Space, then use the arrow keys.</li>
          <li>Press Enter in a to-do to add the next item; Backspace on an empty item removes it.</li>
          <li>Tap a sticker to resize or remove it.</li>
        </ul>
      </section>
    </Panel>
  );
}