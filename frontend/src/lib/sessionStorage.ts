import type { Broker } from '../types/api';

const STORAGE_KEYS = {
  ACCESS_TOKEN: 'logidesk_access_token',
  REFRESH_TOKEN: 'logidesk_refresh_token',
  BROKER: 'logidesk_broker',
  REMEMBER_ME: 'logidesk_remember_me',
} as const;

export interface StoredSession {
  accessToken: string;
  refreshToken: string;
  broker: Broker;
  rememberMe: boolean;
}

type SessionListener = (session: StoredSession | null) => void;
const listeners = new Set<SessionListener>();

function getActiveStorage(): Storage {
  const remember = localStorage.getItem(STORAGE_KEYS.REMEMBER_ME);
  if (remember === 'false') {
    return sessionStorage;
  }
  return localStorage;
}

export const authSessionStorage = {
  getSession(): StoredSession | null {
    const rememberFlag = localStorage.getItem(STORAGE_KEYS.REMEMBER_ME);
    const storage = rememberFlag === 'false' ? sessionStorage : localStorage;

    const accessToken = storage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    const refreshToken = storage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
    const rawBroker = storage.getItem(STORAGE_KEYS.BROKER);

    if (!accessToken || !refreshToken || !rawBroker) {
      return null;
    }

    try {
      const broker = JSON.parse(rawBroker) as Broker;
      return {
        accessToken,
        refreshToken,
        broker,
        rememberMe: rememberFlag !== 'false',
      };
    } catch {
      return null;
    }
  },

  getAccessToken(): string | null {
    return getActiveStorage().getItem(STORAGE_KEYS.ACCESS_TOKEN);
  },

  getRefreshToken(): string | null {
    return getActiveStorage().getItem(STORAGE_KEYS.REFRESH_TOKEN);
  },

  saveSession(session: StoredSession): void {
    // Clear both first to avoid stale tokens across storages
    sessionStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    sessionStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    sessionStorage.removeItem(STORAGE_KEYS.BROKER);
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.BROKER);

    localStorage.setItem(STORAGE_KEYS.REMEMBER_ME, String(session.rememberMe));
    const target = session.rememberMe ? localStorage : sessionStorage;

    target.setItem(STORAGE_KEYS.ACCESS_TOKEN, session.accessToken);
    target.setItem(STORAGE_KEYS.REFRESH_TOKEN, session.refreshToken);
    target.setItem(STORAGE_KEYS.BROKER, JSON.stringify(session.broker));

    listeners.forEach((listener) => listener(session));
  },

  updateTokens(accessToken: string, refreshToken: string): void {
    const current = this.getSession();
    const target = getActiveStorage();
    target.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
    target.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);

    if (current) {
      const updated: StoredSession = {
        ...current,
        accessToken,
        refreshToken,
      };
      listeners.forEach((listener) => listener(updated));
    }
  },

  updateBroker(broker: Broker): void {
    const current = this.getSession();
    if (!current) return;
    const target = getActiveStorage();
    target.setItem(STORAGE_KEYS.BROKER, JSON.stringify(broker));
    const updated: StoredSession = { ...current, broker };
    listeners.forEach((listener) => listener(updated));
  },

  clearSession(): void {
    [localStorage, sessionStorage].forEach((store) => {
      store.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      store.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
      store.removeItem(STORAGE_KEYS.BROKER);
    });
    localStorage.removeItem(STORAGE_KEYS.REMEMBER_ME);
    listeners.forEach((listener) => listener(null));
  },

  subscribe(listener: SessionListener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
