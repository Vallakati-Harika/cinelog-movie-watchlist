import { useNavigate } from 'react-router-dom';
import CinelogLogo from '../components/CinelogLogo';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div style={styles.pageContainer}>
      <div style={styles.contentCard}>
        <CinelogLogo size={88} showText={true} />
        <h1 style={styles.title}>CineLog</h1>
        <p style={styles.subtitle}>Your movie watchlist and review dashboard.</p>

        <p style={styles.description}>
          Sign in to manage your watchlist, track watched movies, and explore trending titles.
        </p>

        <button
          onClick={() => navigate('/login')}
          className="btn btn-primary btn-pill"
          style={styles.loginBtn}
        >
          Sign In
        </button>
      </div>
    </div>
  );
}

const styles = {
  pageContainer: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    background: '#09090e',
    color: '#fff',
  },
  contentCard: {
    maxWidth: 520,
    width: '100%',
    padding: '40px 32px',
    background: 'rgba(16, 16, 28, 0.95)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    borderRadius: 24,
    textAlign: 'center' as const,
    boxShadow: '0 24px 80px rgba(0,0,0,0.35)',
  },
  title: {
    fontSize: '2.5rem',
    margin: '24px 0 12px',
    lineHeight: 1.05,
  },
  subtitle: {
    fontSize: '1rem',
    color: '#cfd5e5',
    margin: '0 0 24px',
  },
  description: {
    fontSize: '1rem',
    color: '#a1a9bc',
    marginBottom: 32,
    lineHeight: 1.7,
  },
  loginBtn: {
    minWidth: 180,
    fontSize: '0.95rem',
  },
};
