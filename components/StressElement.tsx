import { DEG, normalize180 } from "@/lib/engineering";
import type { StressInput, StressResult } from "@/lib/engineering";
import { formatValue } from "./ui";

type Props = { input: StressInput; result: StressResult };

type ArrowProps = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: "blue" | "orange" | "teal" | "gray";
  dashed?: boolean;
};

function Arrow({ x1, y1, x2, y2, color, dashed = false }: ArrowProps) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} className={`stress-arrow arrow-${color} ${dashed ? "is-dashed" : ""}`} markerEnd={`url(#element-arrow-${color})`} />;
}

export default function StressElement({ input, result }: Props) {
  const cx = 260;
  const cy = 208;
  const h = 78;
  const left = cx - h;
  const right = cx + h;
  const top = cy - h;
  const bottom = cy + h;
  const theta = normalize180(input.thetaDeg);
  const normalColor = (value: number): "blue" | "orange" => value >= 0 ? "blue" : "orange";

  const normalArrow = (face: "left" | "right" | "top" | "bottom", value: number) => {
    const color = normalColor(value);
    const tension = value >= 0;
    if (face === "right") return tension
      ? <Arrow x1={right} y1={cy} x2={right + 58} y2={cy} color={color} />
      : <Arrow x1={right + 58} y1={cy} x2={right} y2={cy} color={color} />;
    if (face === "left") return tension
      ? <Arrow x1={left} y1={cy} x2={left - 58} y2={cy} color={color} />
      : <Arrow x1={left - 58} y1={cy} x2={left} y2={cy} color={color} />;
    if (face === "top") return tension
      ? <Arrow x1={cx} y1={top} x2={cx} y2={top - 58} color={color} />
      : <Arrow x1={cx} y1={top - 58} x2={cx} y2={top} color={color} />;
    return tension
      ? <Arrow x1={cx} y1={bottom} x2={cx} y2={bottom + 58} color={color} />
      : <Arrow x1={cx} y1={bottom + 58} x2={cx} y2={bottom} color={color} />;
  };

  const shearArrow = (face: "left" | "right" | "top" | "bottom") => {
    const positive = result.tauN >= 0;
    const color = "teal" as const;
    if (face === "right") return positive
      ? <Arrow x1={right} y1={cy + 42} x2={right} y2={cy - 42} color={color} />
      : <Arrow x1={right} y1={cy - 42} x2={right} y2={cy + 42} color={color} />;
    if (face === "left") return positive
      ? <Arrow x1={left} y1={cy - 42} x2={left} y2={cy + 42} color={color} />
      : <Arrow x1={left} y1={cy + 42} x2={left} y2={cy - 42} color={color} />;
    if (face === "top") return positive
      ? <Arrow x1={cx - 42} y1={top} x2={cx + 42} y2={top} color={color} />
      : <Arrow x1={cx + 42} y1={top} x2={cx - 42} y2={top} color={color} />;
    return positive
      ? <Arrow x1={cx + 42} y1={bottom} x2={cx - 42} y2={bottom} color={color} />
      : <Arrow x1={cx - 42} y1={bottom} x2={cx + 42} y2={bottom} color={color} />;
  };

  const nLength = 132;
  const nX = cx + nLength * Math.cos(theta * DEG);
  const nY = cy - nLength * Math.sin(theta * DEG);
  const mX = cx + nLength * Math.cos((theta + 90) * DEG);
  const mY = cy - nLength * Math.sin((theta + 90) * DEG);

  return (
    <section className="card visual-card element-card">
      <div className="card-heading">
        <div>
          <span className="section-kicker">CORRESPONDING ELEMENT</span>
          <h2>Rotated stress element</h2>
        </div>
        <span className="angle-badge">θ = {formatValue(theta, 1)}°</span>
      </div>
      <p className="card-description">The solid element is rotated <strong>CCW by θ</strong>; the dashed square is the original x–y element.</p>
      <svg className="element-svg" viewBox="0 0 520 420" role="img" aria-label={`Stress element rotated counterclockwise ${formatValue(theta, 1)} degrees`}>
        <defs>
          {(["blue", "orange", "teal", "gray"] as const).map((color) => (
            <marker key={color} id={`element-arrow-${color}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" className={`arrow-fill-${color}`} />
            </marker>
          ))}
        </defs>

        <line x1="62" y1={cy} x2="458" y2={cy} className="element-axis" />
        <line x1={cx} y1="348" x2={cx} y2="48" className="element-axis" />
        <text x="464" y={cy + 5} className="element-axis-label">x</text>
        <text x={cx + 8} y="52" className="element-axis-label">y</text>
        <rect x={cx - 94} y={cy - 94} width="188" height="188" rx="2" className="original-element" />

        <g transform={`rotate(${-theta} ${cx} ${cy})`}>
          <rect x={left} y={top} width={2 * h} height={2 * h} rx="3" className="rotated-element" />
          {normalArrow("right", result.sigmaN)}
          {normalArrow("left", result.sigmaN)}
          {normalArrow("top", result.sigmaM)}
          {normalArrow("bottom", result.sigmaM)}
          {shearArrow("right")}
          {shearArrow("left")}
          {shearArrow("top")}
          {shearArrow("bottom")}
        </g>

        <line x1={cx} y1={cy} x2={nX} y2={nY} className="normal-axis-n" markerEnd="url(#element-arrow-gray)" />
        <line x1={cx} y1={cy} x2={mX} y2={mY} className="normal-axis-m" markerEnd="url(#element-arrow-gray)" />
        <circle cx={cx} cy={cy} r="4" className="element-center" />
        <text x={nX + 8} y={nY - 6} className="rotated-axis-label">n</text>
        <text x={mX + 8} y={mY - 6} className="rotated-axis-label">m</text>
      </svg>

      <div className="element-values">
        <div><span>σn</span><strong>{formatValue(result.sigmaN)} <small>MPa</small></strong></div>
        <div><span>σm</span><strong>{formatValue(result.sigmaM)} <small>MPa</small></strong></div>
        <div><span>τn = τnm</span><strong>{formatValue(result.tauN)} <small>MPa</small></strong></div>
      </div>
      <div className="element-legend">
        <span><i className="legend-line blue" /> Tension: arrows outward</span>
        <span><i className="legend-line orange" /> Compression: arrows inward</span>
        <span><i className="legend-line teal" /> Positive τn on +n face acts in +m</span>
      </div>
    </section>
  );
}
