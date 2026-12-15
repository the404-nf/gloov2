import "./tabs.css";

export function Tabs<T extends string>({ value, tabs, onChange }: { value: T; tabs: { value: T; label: string; count?: number; dot?: boolean }[]; onChange: (v: T) => void }) {
  return (
    <div className="g-tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t.value} type="button" role="tab" aria-selected={t.value === value} onClick={() => onChange(t.value)}>
          {t.label}{t.count !== undefined && <span className="g-tabs-ct">{t.count}</span>}{t.dot && <i className="g-tabs-dot" aria-label="Needs you" />}
        </button>
      ))}
    </div>
  );
}
