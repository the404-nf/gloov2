import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import "./toast.css";

const Ctx = createContext<(m: string) => void>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);
  const t = useRef<number>(0);
  const show = useCallback((m: string) => { setMsg(m); clearTimeout(t.current); t.current = window.setTimeout(() => setMsg(null), 2000); }, []);
  return <Ctx.Provider value={show}>{children}{msg && <div className="g-toast" role="status">{msg}</div>}</Ctx.Provider>;
}
