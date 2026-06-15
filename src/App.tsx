import { Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import { useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import WatchlistPage from './pages/WatchlistPage';
import ReviewsPage from './pages/ReviewsPage';
import BrowsePage from './pages/BrowsePage';
import MovieDetailPage from './pages/MovieDetailPage';

function App() {
  const { isLoggedIn } = useAuth();

  // Not logged in → show landing page or login page
  if (!isLoggedIn) {
    return (
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  // Logged in → show app with sidebar
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="app-main">
        <div className="page-content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/watchlist" element={<WatchlistPage />} />
            <Route path="/reviews" element={<ReviewsPage />} />
            <Route path="/browse" element={<BrowsePage />} />
            <Route path="/browse/:category" element={<BrowsePage />} />
            <Route path="/browse/genre/:genreId" element={<BrowsePage />} />
            <Route path="/movie/:id" element={<MovieDetailPage />} />
            <Route path="/login" element={<Navigate to="/dashboard" replace />} />
            {/* Legacy routes redirect to browse */}
            <Route path="/telugu" element={<Navigate to="/browse/te" replace />} />
            <Route path="/hindi" element={<Navigate to="/browse/hi" replace />} />
            <Route path="/english" element={<Navigate to="/browse/en" replace />} />
            <Route path="/tamil" element={<Navigate to="/browse/ta" replace />} />
            <Route path="/horror" element={<Navigate to="/browse/genre/27" replace />} />
            <Route path="/comedy" element={<Navigate to="/browse/genre/35" replace />} />
            <Route path="/family" element={<Navigate to="/browse/genre/10751" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default App;