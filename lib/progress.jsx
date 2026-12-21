"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { chapters } from "@/lib/chapters";

const STORAGE_KEY = "shallow/deepCopy-progress-v1";
const ProgressContext = createContext(null);

export function ProgressProvider({ children }) {
  const [completed, setCompleted] = useState([]);
  const [ready, setReady] = useState(false);

  // Load after mount so server and client markup match on first render.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setCompleted(
            parsed.filter((s) => chapters.some((c) => c.slug === s)),
          );
        }
      }
    } catch {
      // Storage can be unavailable (private mode). Progress then lives in memory only.
    }
    setReady(true);
  }, []);

  const persist = useCallback((next) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const toggle = useCallback(
    (slug) => {
      setCompleted((prev) => {
        const next = prev.includes(slug)
          ? prev.filter((s) => s !== slug)
          : [...prev, slug];
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const reset = useCallback(() => {
    setCompleted([]);
    persist([]);
  }, [persist]);

  const value = useMemo(
    () => ({
      completed,
      ready,
      total: chapters.length,
      isDone: (slug) => completed.includes(slug),
      toggle,
      reset,
      percent: Math.round((completed.length / chapters.length) * 100),
    }),
    [completed, ready, toggle, reset],
  );

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx)
    throw new Error("useProgress must be used inside <ProgressProvider>");
  return ctx;
}
