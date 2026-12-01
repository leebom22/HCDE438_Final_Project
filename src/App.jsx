import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import BoardPage from './components/BoardPage.jsx';
import { isValidDateKey, todayKey } from './lib/dates';

// Reads the date from the URL (/board/2026-12-01). A broken date such as
// /board/2026-13-40 sends the user to today's board instead.
function BoardRoute() {
  const { date } = useParams();
  if (!isValidDateKey(date)) return <Navigate to={`/board/${todayKey()}`} replace />;
  return <BoardPage dateKey={date} />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/board/:date" element={<BoardRoute />} />
      <Route path="*" element={<Navigate to={`/board/${todayKey()}`} replace />} />
    </Routes>
  );
}