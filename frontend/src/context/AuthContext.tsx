import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Broker, LoginRequest, RegisterRequest, RegisterResponseData } from '../types/api';
import { authSessionStorage } from '../lib/sessionStorage';
import { authService } from '../services/auth.service';
import { normalizeAzPhone } from '../utils/formatters';

interface AuthContextValue {
  broker: Broker | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isInitializing: boolean;
  login: (payload: LoginRequest) => Promise<Broker>;
  register: (payload: RegisterRequest) => Promise<RegisterResponseData>;
  logout: () => Promise<void>;
  uploadStamp: (file: File) => Promise<string>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [broker, setBroker] = useState<Broker | null>(() => {
    return authSessionStorage.getSession()?.broker ?? null;
  });
  const [isInitializing, setIsInitializing] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = authSessionStorage.subscribe((session) => {
      setBroker(session?.broker ?? null);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let active = true;
    const existing = authSessionStorage.getSession();
    if (!existing) {
      setIsInitializing(false);
      return;
    }

    authService
      .getMe()
      .then((freshBroker) => {
        if (active) {
          authSessionStorage.updateBroker(freshBroker);
          setBroker(freshBroker);
        }
      })
      .catch(() => {
        if (active) {
          authSessionStorage.clearSession();
          setBroker(null);
        }
      })
      .finally(() => {
        if (active) {
          setIsInitializing(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (payload: LoginRequest): Promise<Broker> => {
    const normalizedPhone = normalizeAzPhone(payload.phone);
    const data = await authService.login({
      ...payload,
      phone: normalizedPhone,
    });

    authSessionStorage.saveSession({
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      broker: data.broker,
      rememberMe: payload.remember_me,
    });
    setBroker(data.broker);
    return data.broker;
  }, []);

  const register = useCallback(async (payload: RegisterRequest): Promise<RegisterResponseData> => {
    return authService.register({
      ...payload,
      phone: normalizeAzPhone(payload.phone),
    });
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    const refreshToken = authSessionStorage.getRefreshToken();
    try {
      await authService.logout(refreshToken);
    } catch {
      // Clear local session regardless of network
    } finally {
      authSessionStorage.clearSession();
      setBroker(null);
    }
  }, []);

  const uploadStamp = useCallback(async (file: File): Promise<string> => {
    const stampUrl = await authService.uploadStamp(file);
    setBroker((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, stamp_image_url: stampUrl };
      authSessionStorage.updateBroker(updated);
      return updated;
    });
    return stampUrl;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      broker,
      isAuthenticated: Boolean(broker),
      isAdmin: broker?.role === 'ADMIN',
      isInitializing,
      login,
      register,
      logout,
      uploadStamp,
    }),
    [broker, isInitializing, login, register, logout, uploadStamp]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return ctx;
}
