import type { ReactNode } from "react";

export function formatValue(value: number | null | undefined, digits = 3): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  const absolute = Math.abs(value);
  if (value !== 0 && (absolute >= 10000 || absolute < 0.001)) return value.toExponential(3);
  return value.toFixed(digits);
}

export function formatAngle(value: number | null | undefined): string {
  return value === null || value === undefined || !Number.isFinite(value)
    ? "Undefined"
    : `${value.toFixed(2)}°`;
}

type NumberFieldProps = {
  label: string;
  symbol: ReactNode;
  unit?: string;
  value: number;
  onChange: (value: number) => void;
  step?: number | string;
  min?: number;
  max?: number;
  hint?: string;
};

export function NumberField({
  label,
  symbol,
  unit,
  value,
  onChange,
  step = "any",
  min,
  max,
  hint,
}: NumberFieldProps) {
  return (
    <label className="number-field">
      <span className="field-label">
        <span>{label}</span>
        <span className="field-symbol">{symbol}</span>
      </span>
      <span className="input-wrap">
        <input
          type="number"
          value={Number.isFinite(value) ? value : ""}
          onChange={(event) => onChange(event.target.valueAsNumber)}
          step={step}
          min={min}
          max={max}
          aria-label={`${label} ${typeof symbol === "string" ? symbol : ""} ${unit ?? ""}`}
        />
        {unit && <span className="input-unit">{unit}</span>}
      </span>
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

type ResultCardProps = {
  label: string;
  symbol: ReactNode;
  value: number | null;
  unit: string;
  digits?: number;
  tone?: "blue" | "teal" | "orange" | "plain";
  emptyLabel?: string;
};

export function ResultCard({
  label,
  symbol,
  value,
  unit,
  digits = 3,
  tone = "plain",
  emptyLabel = "—",
}: ResultCardProps) {
  const invalid = value === null || !Number.isFinite(value);
  return (
    <div className={`result-metric tone-${tone}`}>
      <div className="metric-label">
        <span>{label}</span>
        <span className="metric-symbol">{symbol}</span>
      </div>
      <div className="metric-value">
        {invalid ? emptyLabel : formatValue(value, digits)}
        {!invalid && <span className="metric-unit">{unit}</span>}
      </div>
    </div>
  );
}

export function InlineIcon({ name, size = 18 }: { name: "info" | "download" | "print" | "reset" | "check" | "close" | "book" | "drag"; size?: number }) {
  const paths: Record<string, ReactNode> = {
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>,
    download: <><path d="M12 3v12m0 0 4-4m-4 4-4-4M5 19h14" /></>,
    print: <><path d="M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7z" /><path d="M17 11h.01" /></>,
    reset: <><path d="M4 4v6h6M5.5 15a7 7 0 1 0 .5-7L4 10" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5zM20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5z" /></>,
    drag: <><path d="M8 11V7a2 2 0 0 1 4 0v4-6a2 2 0 0 1 4 0v6-3a2 2 0 0 1 4 0v7c0 4-3 7-7 7h-1c-3 0-5-1-7-4l-2-3a2 2 0 0 1 3-2l2 2" /></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
