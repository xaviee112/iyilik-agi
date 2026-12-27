import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';

interface NavigateOptions {
  replace?: boolean;
  scroll?: boolean;
}

interface RouterContextValue {
  pathname: string;
  search: string;
  hash: string;
  navigate: (to: string, options?: NavigateOptions) => void;
  getQueryParam: (key: string) => string | null;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function normalizePathname(raw: string): string {
  if (!raw || raw === '/') return '/';
  const cleaned = raw.replace(/\/+$/, '');
  return cleaned || '/';
}

function parseLocation() {
  if (typeof window === 'undefined') {
    return { pathname: '/', search: '', hash: '' };
  }
  return {
    pathname: normalizePathname(window.location.pathname),
    search: window.location.search || '',
    hash: window.location.hash || '',
  };
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [loc, setLoc] = useState(parseLocation);
  const skipNextScrollRef = useRef(false);
  const scrollTickRef = useRef(0);
  const [scrollTick, setScrollTick] = useState(0);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    const handlePopState = () => {
      skipNextScrollRef.current = false;
      setLoc(parseLocation());
      scrollTickRef.current += 1;
      setScrollTick(scrollTickRef.current);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Run scroll AFTER React commits the target page DOM
  useEffect(() => {
    if (skipNextScrollRef.current) {
      skipNextScrollRef.current = false;
      return;
    }

    if (loc.hash) {
      const id = loc.hash.slice(1);
      const scrollToTarget = (attempt = 0) => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (attempt < 5) {
          window.requestAnimationFrame(() => scrollToTarget(attempt + 1));
        } else {
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        }
      };
      const rafId = window.requestAnimationFrame(() => scrollToTarget(0));
      return () => window.cancelAnimationFrame(rafId);
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [loc.pathname, loc.hash, scrollTick]);

  const navigate = useCallback((to: string, options?: NavigateOptions) => {
    if (typeof window === 'undefined') return;

    const url = new URL(to, window.location.origin);
    const nextPathname = normalizePathname(url.pathname);
    const nextSearch = url.search || '';
    const nextHash = url.hash || '';
    const nextHref = `${nextPathname}${nextSearch}${nextHash}`;
    const shouldScroll = options?.scroll !== false;

    if (options?.replace) {
      window.history.replaceState({}, '', nextHref);
    } else if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== nextHref) {
      window.history.pushState({}, '', nextHref);
    }

    if (!shouldScroll) {
      skipNextScrollRef.current = true;
    } else {
      skipNextScrollRef.current = false;
      scrollTickRef.current += 1;
      setScrollTick(scrollTickRef.current);
    }

    setLoc({
      pathname: nextPathname,
      search: nextSearch,
      hash: nextHash,
    });
  }, []);

  const getQueryParam = useCallback(
    (key: string) => {
      const params = new URLSearchParams(loc.search);
      return params.get(key);
    },
    [loc.search],
  );

  return (
    <RouterContext.Provider
      value={{
        pathname: loc.pathname,
        search: loc.search,
        hash: loc.hash,
        navigate,
        getQueryParam,
      }}
    >
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used inside RouterProvider');
  }
  return ctx;
}
