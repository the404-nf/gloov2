import { useRef } from "react";

/** A slider whose stops are only the allowed tokens. It truly slides; the value snaps to the nearest token. */
export function StepSlider({ label, list, value, pending, onChange, onDragStart, onDragEnd }: {
  label: string; list: string[]; value: string; pending: (t: string) => boolean;
  onChange: (t: string) => void; onDragStart: () => void; onDragEnd: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const n = list.length - 1;
  const i = Math.max(0, list.indexOf(value));
  const pc = (j: number) => (n ? (j / n) * 100 : 0);
  const at = (x: number) => {
    const r = ref.current!.getBoundingClientRect();
    const f = Math.max(0, Math.min(1, (x - r.left) / r.width));
    thumb.current!.style.left = fill.current!.style.width = `${f * 100}%`;
    const t = list[Math.round(f * n)];
    if (t !== value) onChange(t);
  };
  return (
    <div ref={ref} className="stp" role="slider" tabIndex={0} aria-label={label} aria-valuetext={value} aria-valuemin={0} aria-valuemax={n} aria-valuenow={i}
      onPointerDown={(e) => {
        e.preventDefault(); ref.current!.setPointerCapture(e.pointerId); ref.current!.dataset.drag = "1"; onDragStart(); at(e.clientX);
        const mv = (ev: PointerEvent) => at(ev.clientX);
        const up = () => { ref.current!.removeEventListener("pointermove", mv); ref.current!.removeEventListener("pointerup", up); delete ref.current!.dataset.drag; onDragEnd(); };
        ref.current!.addEventListener("pointermove", mv); ref.current!.addEventListener("pointerup", up);
      }}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault(); onChange(list[Math.max(0, Math.min(n, i + (e.key === "ArrowRight" ? 1 : -1)))]);
      }}>
      <span className="stp-tr" />
      <span ref={fill} className="stp-fl" style={{ width: `${pc(i)}%` }} />
      {list.map((t, j) => <span key={t} className="stp-tk" data-on={t === value || undefined} data-pending={pending(t) || undefined} style={{ left: `${pc(j)}%` }} title={t} />)}
      <span ref={thumb} className="stp-th" style={{ left: `${pc(i)}%` }} />
    </div>
  );
}
