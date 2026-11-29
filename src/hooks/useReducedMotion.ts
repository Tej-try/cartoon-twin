import { useEffect, useState } from "react";

const STORAGE_KEY = "pookie_reduced_motion";
const LISTENERS = new Set<() => void>();

export function getStoredReducedMotion(): boolean | null {
  if (typeof window === "undefined") return null;
  const val = localStorage.getItem(STORAGE_KEY);
  if (val === "true") return true;
  if (val === "false") return false;
  return null;
}

export function setInAppReducedMotion(value: boolean | null) {
  if (typeof window === "undefined") return;
  if (value === null) {
    localStorage.removeItem(STORAGE_KEY);
    document.documentElement.classList.remove("user-reduced-motion");
  } else {
    localStorage.setItem(STORAGE_KEY, String(value));
    document.documentElement.classList.toggle("user-reduced-motion", value);
  }
  LISTENERS.forEach((cb) => cb());
}

export function useReducedMotion() {
  const q = "(prefers-reduced-motion: reduce)";
  const [systemMotion, setSystemMotion] = useState(() => (typeof window !== "undefined" ? matchMedia(q).matches : false));
  const [override, setOverride] = useState<boolean | null>(() => getStoredReducedMotion());

  useEffect(() => {
    const m = matchMedia(q);
    const f = () => setSystemMotion(m.matches);
    m.addEventListener("change", f);
    const onStoreChange = () => setOverride(getStoredReducedMotion());
    LISTENERS.add(onStoreChange);

    // Sync root class on load
    const stored = getStoredReducedMotion();
    if (stored !== null) {
      document.documentElement.classList.toggle("user-reduced-motion", stored);
    }

    return () => {
      m.removeEventListener("change", f);
      LISTENERS.delete(onStoreChange);
    };
  }, []);

  return override !== null ? override : systemMotion;
}
