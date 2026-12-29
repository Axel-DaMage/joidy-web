'use client';

import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { useRouter } from 'next/navigation';
import type { Lang, Dict } from '@/types';
import es from './es.json';
import en from './en.json';

const dicts: Record<Lang, Dict> = { es, en };
// Same name backs both the cookie and the localStorage key.
const STORAGE_KEY = 'joidy-lang';
const listeners = new Set<() => void>();

// In-memory fallback so language switching still works when localStorage
// is unavailable (private mode, storage disabled/blocked).
let memoryLang: Lang | null = null;

function isLang(value: unknown): value is Lang {
  return value === 'en' || value === 'es';
}

// The cookie is the source of truth: it is what the server reads to render
// the correct language on first paint. localStorage is a legacy fallback
// for browsers where the cookie cannot be set.
function getCookieLang(): Lang | null {
  try {
    const match = document.cookie.match(
      new RegExp(`(?:^|;\\s*)${STORAGE_KEY}=(\\w+)`),
    );
    if (match && isLang(match[1])) return match[1];
  } catch {
    // document.cookie unavailable — fall through.
  }
  return null;
}

function writeCookieLang(lang: Lang) {
  try {
    // `Secure` only on HTTPS so the cookie still works on localhost dev.
    const secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${STORAGE_KEY}=${lang}; path=/; max-age=31536000; SameSite=Lax${secure}`;
  } catch {
    // Cookies unavailable — localStorage/memory still cover the session.
  }
}

function getStoredLang(): Lang {
  const cookie = getCookieLang();
  if (cookie) return cookie;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isLang(stored)) return stored;
  } catch {
    // localStorage unavailable — fall through to the in-memory value.
  }
  return memoryLang ?? 'es';
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  // The 'storage' event only fires in other tabs; same-tab updates go
  // through setLang -> listeners above.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    if (event.newValue !== null && !isLang(event.newValue)) return;
    callback();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener('storage', onStorage);
  };
}

interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Dict;
}

const I18nContext = createContext<I18nCtx>({
  lang: 'es',
  setLang: () => {},
  t: es,
});

export function I18nProvider({
  children,
  initialLang = 'es',
}: {
  children: ReactNode;
  // Resolved server-side from the `joidy-lang` cookie so SSR and the first
  // client render agree — no hydration mismatch, no language flash.
  initialLang?: Lang;
}) {
  const serverLang: Lang = isLang(initialLang) ? initialLang : 'es';
  const lang = useSyncExternalStore(
    subscribe,
    getStoredLang,
    (): Lang => serverLang,
  );

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    // Reconcile storage with the cookie (source of truth): sync localStorage
    // when it disagrees, or migrate a legacy localStorage-only preference
    // into the cookie so the next SSR render picks it up.
    const cookie = getCookieLang();
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (cookie) {
        if (stored !== cookie) localStorage.setItem(STORAGE_KEY, cookie);
      } else if (isLang(stored)) {
        writeCookieLang(stored);
      }
    } catch {
      // Storage unavailable — nothing to reconcile.
    }
  }, []);

  const router = useRouter();
  const setLang = useCallback((l: Lang) => {
    memoryLang = l;
    // Write the cookie first so the next request/SSR already renders `l`.
    writeCookieLang(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      // Storage unavailable — keep the cookie + in-memory values only.
    }
    listeners.forEach((cb) => cb());
    // Server-rendered content (docs MDX, metadata) reads the cookie — refresh
    // so it re-renders in the new language.
    router.refresh();
  }, [router]);

  return (
    <I18nContext.Provider value={{ lang, setLang, t: dicts[lang] }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
