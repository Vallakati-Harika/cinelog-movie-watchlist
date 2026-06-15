import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

export interface AuthUser {
  email: string;
  name: string;
  avatarColor: string;
}

export interface AuthContextType {
  user: AuthUser | null;
  isLoggedIn: boolean;
  login: (email: string, password: string) => { success: boolean; error?: string };
  register: (name: string, email: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
}

const AUTH_KEY = 'cinelog-auth';
const USERS_KEY = 'cinelog-users';

const AVATAR_COLORS = [
  '#8b5cf6', '#ec4899', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#6366f1',
];

function getRandomColor() {
  return AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const stored = localStorage.getItem(AUTH_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_KEY);
    }
  }, [user]);

  function getUsers(): Record<string, { name: string; password: string; avatarColor: string }> {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveUsers(users: Record<string, { name: string; password: string; avatarColor: string }>) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function login(email: string, password: string) {
    const users = getUsers();
    const entry = users[email.toLowerCase()];
    if (!entry) {
      return { success: false, error: 'No account found with this email.' };
    }
    if (entry.password !== password) {
      return { success: false, error: 'Incorrect password.' };
    }
    setUser({ email: email.toLowerCase(), name: entry.name, avatarColor: entry.avatarColor });
    return { success: true };
  }

  function register(name: string, email: string, password: string) {
    const users = getUsers();
    if (users[email.toLowerCase()]) {
      return { success: false, error: 'An account with this email already exists.' };
    }
    const avatarColor = getRandomColor();
    users[email.toLowerCase()] = { name, password, avatarColor };
    saveUsers(users);
    setUser({ email: email.toLowerCase(), name, avatarColor });
    return { success: true };
  }

  function logout() {
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, isLoggedIn: !!user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
