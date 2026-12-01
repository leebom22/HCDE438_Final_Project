import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import BoardPage from './components/BoardPage.jsx';
import StatusScreen from './components/StatusScreen.jsx';
import { useAuth } from './hooks/useAuth.jsx';
import { isFirebaseConfigured } from './lib/firebase';
import { isValidDateKey, todayKey } from './lib/dates';

function BoardRoute() {
  const { date } = useParams();
  if (!isValidDateKey(date)) return <Navigate to={`/board/${todayKey()}`} replace />;
  return <BoardPage dateKey={date} />;
}

export default function App() {
  const { user, ready, error } = useAuth();

  if (!isFirebaseConfigured) {
    return (
      <StatusScreen title="Connect Firebase to start pinning">
        <p>
          Copy <code>.env.example</code> to <code>.env.local</code>, paste your Firebase web app
          settings into it, then restart <code>npm run dev</code>.
        </p>
      </StatusScreen>
    );
  }

  if (error) {
    const disabled =
      error.code === 'auth/operation-not-allowed' || error.code === 'auth/admin-restricted-operation';
    return (
      <StatusScreen title="Sign-in didn't work">
        <p>
          {disabled
            ? 'Anonymous sign-in is turned off for this Firebase project. Turn it on in Firebase console → Authentication → Sign-in method → Anonymous, then reload.'
            : `Firebase returned: ${error.message}`}
        </p>
      </StatusScreen>
    );
  }

  if (!ready || !user) return <StatusScreen title="Getting your board ready…" loading />;

  return (
    <Routes>
      <Route path="/board/:date" element={<BoardRoute />} />
      <Route path="*" element={<Navigate to={`/board/${todayKey()}`} replace />} />
    </Routes>
  );
}