"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ThemeContext from "./context";
import { Theme, ThemeConfig, ThemeMode, ThemeProviderProps } from "./type";
import { defaultTheme } from "./default";
import { THEME_STORAGE_KEY } from "./constant";

const isObject = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

const deepMerge = (base: Record<string, unknown>, override?: Record<string, unknown>): Record<string, unknown> => {
  if (!override) return base;

  const result = { ...base };

  for (const key of Object.keys(override)) {
    const next = override[key];
    const current = base[key];

    if (next === undefined) continue;

    result[key] = isObject(current) && isObject(next) ? deepMerge(current, next) : next;
  }

  return result;
};

const mergeTheme = (base: ThemeConfig, override?: Theme): ThemeConfig => {
  if (!override) return base;

  return deepMerge(base as unknown as Record<string, unknown>, override as unknown as Record<string, unknown>) as ThemeConfig;
};

const getSavedMode = (): ThemeMode | null => {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    return null;
  }

  return null;
};

const getSystemMode = (): ThemeMode => {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

const applyMode = (mode: ThemeMode) => {
  const root = document.documentElement;
  root.classList.toggle("dark", mode === "dark");
  root.style.colorScheme = mode;
};

const ThemeProvider = <TSignature = unknown, TUpload = unknown>({ theme, upload, routes, children }: ThemeProviderProps<TSignature, TUpload>) => {
  const merged = useMemo(() => mergeTheme(defaultTheme, theme), [theme]);
  const [mode, setMode] = useState<ThemeMode>(merged.mode);
  const initialized = useRef(false);

  useEffect(() => {
    let next = mode;

    if (!initialized.current) {
      next = getSavedMode() ?? getSystemMode();
      initialized.current = true;
      setMode(next);
    }

    applyMode(next);

    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      return;
    }
  }, [mode]);

  const toggleMode = useCallback(() => {
    setMode((current) => (current === "dark" ? "light" : "dark"));
  }, []);

  const value = useMemo(
    () => ({
      ...merged,
      mode,
      setMode,
      toggleMode,
      upload,
    }),
    [merged, mode, toggleMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export default ThemeProvider;
