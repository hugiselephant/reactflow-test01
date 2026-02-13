export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="sb-toggle">
      <span className="sb-toggle-label">{label}</span>
      <button
        className={`sb-toggle-track ${checked ? 'sb-toggle-on' : ''}`}
        onClick={() => onChange(!checked)}
        role="switch"
        aria-checked={checked}
      >
        <span className="sb-toggle-thumb" />
      </button>
    </label>
  );
}

export function SliderField({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  unit = '',
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  unit?: string;
}) {
  return (
    <label className="sb-slider">
      <div className="sb-slider-header">
        <span className="sb-slider-label">{label}</span>
        <span className="sb-slider-value">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="sb-slider-input"
      />
    </label>
  );
}

export function Section({
  title,
  icon,
  children,
  defaultOpen = true,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details className="sb-section" open={defaultOpen}>
      <summary className="sb-section-header">
        <span className="sb-section-icon">{icon}</span>
        <span className="sb-section-title">{title}</span>
        <svg className="sb-section-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M3 5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </summary>
      <div className="sb-section-body">{children}</div>
    </details>
  );
}
