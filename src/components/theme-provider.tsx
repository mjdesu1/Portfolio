import { createContext, useCallback, useEffect, useState } from "react";

export type Theme = "dark" | "light";

type ThemeProviderProps = {
  children: React.ReactNode;
  storageKey?: string;
};

type ThemeProviderState = {
  theme: Theme;
  isOverridden: boolean;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
};

const STORAGE_KEY = "color-scheme";

function getSystemTheme(): Theme {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getStoredOverride(key: string): Theme | null {
  try {
    const val = localStorage.getItem(key);
    return val === "light" || val === "dark" ? val : null;
  } catch {
    return null;
  }
}

function applyThemeToDOM(resolved: Theme, metaContent: "light" | "dark" | "light dark") {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute("content", metaContent);
  }
  document.documentElement.classList.toggle("dark", resolved === "dark");
}

const initialState: ThemeProviderState = {
  theme: "dark",
  isOverridden: false,
  setTheme: () => null,
  toggleTheme: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export { ThemeProviderContext };

export function ThemeProvider({ children, storageKey = STORAGE_KEY }: ThemeProviderProps) {
  const [systemTheme, setSystemTheme] = useState<Theme>(() => getSystemTheme());
  const [override, setOverride] = useState<Theme | null>(() => getStoredOverride(storageKey));

  const resolvedTheme: Theme = override ?? systemTheme;

  useEffect(() => {
    applyThemeToDOM(resolvedTheme, override ?? "light dark");
  }, [resolvedTheme, override]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onMediaChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? "dark" : "light");
    };
    media.addEventListener("change", onMediaChange);

    const onStorage = (e: StorageEvent) => {
      if (e.key === storageKey) {
        const next = e.newValue === "light" || e.newValue === "dark" ? e.newValue : null;
        setOverride(next);
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      media.removeEventListener("change", onMediaChange);
      window.removeEventListener("storage", onStorage);
    };
  }, [storageKey]);

  const applyWithTransition = useCallback((update: () => void) => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced && "startViewTransition" in document && typeof document.startViewTransition === "function") {
      document.startViewTransition(() => {
        update();
      });
    } else {
      update();
    }
  }, []);

  const setTheme = useCallback(
    (next: Theme) => {
      applyWithTransition(() => {
        try {
          if (next === systemTheme) {
            localStorage.removeItem(storageKey);
            setOverride(null);
            applyThemeToDOM(next, "light dark");
          } else {
            localStorage.setItem(storageKey, next);
            setOverride(next);
            applyThemeToDOM(next, next);
          }
        } catch {
          setOverride(next);
          applyThemeToDOM(next, next);
        }
      });
    },
    [applyWithTransition, storageKey, systemTheme]
  );

  const toggleTheme = useCallback(() => {
    const target: Theme = resolvedTheme === "dark" ? "light" : "dark";
    setTheme(target);
  }, [resolvedTheme, setTheme]);

  return (
    <ThemeProviderContext.Provider
      value={{
        theme: resolvedTheme,
        isOverridden: override !== null,
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </ThemeProviderContext.Provider>
  );
}
