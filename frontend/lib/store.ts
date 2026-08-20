import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  setAuth: (token: string, user: User) => void;
  logout: () => void;
}

// Middleware (edge runtime) can't read localStorage/Zustand, so we mirror the
// token into a plain cookie purely so /middleware.ts can redirect protected
// routes without a client-side flash.
function setCookie(token: string | null) {
  if (typeof document === 'undefined') return;
  if (token) {
    document.cookie = `auth-token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
  } else {
    document.cookie = 'auth-token=; path=/; max-age=0';
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setAuth: (token, user) => {
        setCookie(token);
        set({ token, user });
      },
      logout: () => {
        setCookie(null);
        set({ token: null, user: null });
      },
    }),
    { name: 'task-manager-auth' },
  ),
);
