import * as React from 'react';
import { authApi } from '@/api/auth';
import { tokenStore, USER_KEY } from '@/api/client';
import type { User } from '@/types/models';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(() => {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  });
  const [isLoading, setLoading] = React.useState<boolean>(!!tokenStore.getAccess());

  const persistUser = React.useCallback((u: User | null) => {
    if (u) localStorage.setItem(USER_KEY, JSON.stringify(u));
    else localStorage.removeItem(USER_KEY);
    setUser(u);
  }, []);

  const refreshUser = React.useCallback(async () => {
    if (!tokenStore.getAccess()) {
      persistUser(null);
      return;
    }
    try {
      const me = await authApi.me();
      persistUser(me);
    } catch {
      tokenStore.clear();
      persistUser(null);
    }
  }, [persistUser]);

  React.useEffect(() => {
    let mounted = true;
    if (tokenStore.getAccess()) {
      authApi
        .me()
        .then((me) => mounted && persistUser(me))
        .catch(() => {
          tokenStore.clear();
          if (mounted) persistUser(null);
        })
        .finally(() => mounted && setLoading(false));
    } else {
      setLoading(false);
    }
    return () => {
      mounted = false;
    };
  }, [persistUser]);

  const login = React.useCallback(
    async (email: string, password: string) => {
      const res = await authApi.login(email, password);
      tokenStore.set(res.accessToken, res.refreshToken);
      persistUser(res.user);
    },
    [persistUser],
  );

  const register = React.useCallback(
    async (name: string, email: string, password: string) => {
      const res = await authApi.register(name, email, password);
      tokenStore.set(res.accessToken, res.refreshToken);
      persistUser(res.user);
    },
    [persistUser],
  );

  const logout = React.useCallback(async () => {
    const refresh = tokenStore.getRefresh();
    try {
      await authApi.logout(refresh ?? undefined);
    } catch {
      /* swallow */
    }
    tokenStore.clear();
    persistUser(null);
  }, [persistUser]);

  const value: AuthContextValue = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
