import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import CinelogLogo from '../components/CinelogLogo';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailExists, setEmailExists] = useState<boolean | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function checkEmailExists(emailValue: string) {
    try {
      const res = await fetch(`/api/auth/check-email?email=${encodeURIComponent(emailValue)}`);
      const data = await res.json();
      return Boolean(data.exists);
    } catch {
      return false;
    }
  }

  async function updateEmail(value: string) {
    setEmail(value);
    const trimmed = value.trim();
    if (!trimmed) {
      setEmailExists(null);
      return;
    }
    const exists = await checkEmailExists(trimmed);
    setEmailExists(exists);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (isRegister) {
      if (!name.trim()) { setError('Please enter your name.'); setLoading(false); return; }
      if (!email.trim()) { setError('Please enter your email.'); setLoading(false); return; }
      if (password.length < 4) { setError('Password must be at least 4 characters.'); setLoading(false); return; }
      const result = await register(name.trim(), email.trim(), password);
      if (!result.success) { setError(result.error || 'Registration failed.'); setLoading(false); return; }
    } else {
      if (!email.trim()) { setError('Please enter your email.'); setLoading(false); return; }
      if (!password) { setError('Please enter your password.'); setLoading(false); return; }
      const result = await login(email.trim(), password);
      if (!result.success) { setError(result.error || 'Login failed.'); setLoading(false); return; }
    }

    setLoading(false);
    navigate('/dashboard');
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.logoWrap}>
          <CinelogLogo size={48} />
        </div>

        <h1 style={styles.title}>
          {isRegister ? 'Create Account' : 'Welcome Back'}
        </h1>
        <p style={styles.subtitle}>
          {isRegister ? 'Start tracking your movie journey' : 'Sign in to your movie universe'}
        </p>

        <form onSubmit={handleSubmit} style={styles.form}>
          {isRegister && (
            <div style={styles.fieldWrap}>
              <label style={styles.label}>Name</label>
              <input
                id="login-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="input-field"
                style={styles.input}
              />
            </div>
          )}
          <div style={styles.fieldWrap}>
            <label style={styles.label}>Email</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => updateEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-field"
              style={styles.input}
            />
            {emailExists !== null && (
              <div style={emailExists ? styles.infoSuccess : styles.infoWarning}>
                {emailExists
                  ? 'This email is already registered. Use sign in or switch to login.'
                  : 'Email is available for registration.'}
              </div>
            )}
          </div>
          <div style={styles.fieldWrap}>
            <label style={styles.label}>Password</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-field"
              style={styles.input}
            />
          </div>

          {error && <div style={styles.error}>{error}</div>}

          <button
            type="submit"
            className="btn btn-secondary"
            style={styles.submitBtn}
            disabled={loading}
          >
            {loading ? (
              <span style={styles.spinner} />
            ) : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div style={styles.divider}>
          <span style={styles.dividerLine} />
          <span style={styles.dividerText}>or</span>
          <span style={styles.dividerLine} />
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          style={styles.switchBtn}
          onClick={() => { setIsRegister(!isRegister); setError(''); }}
        >
          {isRegister ? 'Already have an account? Sign In' : 'Create a New Account'}
        </button>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    width: '100%',
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#090b12',
    position: 'relative',
    padding: 20,
  },
  card: {
    position: 'relative',
    zIndex: 1,
    width: '100%',
    maxWidth: 420,
    padding: '36px 28px',
    background: '#12131a',
    borderRadius: '20px',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.25)',
  },
  logoWrap: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: 28,
  },
  title: {
    fontSize: '1.75rem',
    fontWeight: 800,
    textAlign: 'center' as const,
    marginBottom: 6,
    letterSpacing: '-0.03em',
  },
  subtitle: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    textAlign: 'center' as const,
    marginBottom: 28,
  },
  form: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 18,
  },
  fieldWrap: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 6,
  },
  label: {
    fontSize: '0.8rem',
    fontWeight: 600,
    color: 'var(--text-secondary)',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.05em',
  },
  input: {
    width: '100%',
  },
  error: {
    padding: '10px 14px',
    background: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.3)',
    borderRadius: 'var(--radius-sm)',
    color: '#f87171',
    fontSize: '0.85rem',
  },
  submitBtn: {
    width: '100%',
    padding: '14px',
    fontSize: '1rem',
    fontWeight: 700,
    marginTop: 4,
  },
  spinner: {
    width: 20,
    height: 20,
    border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: '#fff',
    borderRadius: '50%',
    animation: 'spin 0.6s linear infinite',
    display: 'inline-block',
  },
  divider: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    margin: '24px 0',
  },
  dividerLine: {
    flex: 1,
    height: 1,
    background: 'var(--border-subtle)',
  },
  dividerText: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.1em',
  },
  switchBtn: {
    width: '100%',
    padding: '12px',
    fontSize: '0.9rem',
  },
  infoSuccess: {
    marginTop: 8,
    padding: '10px 12px',
    borderRadius: '12px',
    background: 'rgba(16, 185, 129, 0.12)',
    border: '1px solid rgba(16, 185, 129, 0.2)',
    color: '#a7f3d0',
    fontSize: '0.85rem',
  },
  infoWarning: {
    marginTop: 8,
    padding: '10px 12px',
    borderRadius: '12px',
    background: 'rgba(248, 113, 113, 0.12)',
    border: '1px solid rgba(248, 113, 113, 0.2)',
    color: '#fecaca',
    fontSize: '0.85rem',
  },
  backBtn: {
    position: 'absolute',
    top: 16,
    left: 16,
    fontSize: '0.8rem',
    padding: '6px 12px',
    fontWeight: 500,
  },
};
