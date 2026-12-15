import { useEffect, useState, type Dispatch, type SetStateAction } from "react";

const KEY = "gloo-prototype:";
/** useState that survives reloads. "Reset prototype" clears every key. */
export function usePersisted<T>(name: string, initial: T): [T, Dispatch<SetStateAction<T>>] {
  const [v, setV] = useState<T>(() => {
    try { const s = localStorage.getItem(KEY + name); return s ? (JSON.parse(s) as T) : initial; } catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem(KEY + name, JSON.stringify(v)); } catch { /* private mode */ } }, [name, v]);
  return [v, setV];
}
export function resetPrototype() {
  try { Object.keys(localStorage).filter((k) => k.startsWith(KEY)).forEach((k) => localStorage.removeItem(k)); } catch { /* ignore */ }
  location.hash = ""; location.reload();
}
