import { DEG } from "@/lib/engineering";
import type { RosetteType } from "@/lib/engineering";

const COLORS = ["#2563eb", "#0f766e", "#d97706"];

export default function RosetteDiagram({ type }: { type: RosetteType }) {
  const angles = type === "rectangular" ? [0, 45, 90] : [0, 60, 120];
  const labels = type === "rectangular" ? ["ε0", "ε45", "ε90"] : ["ε0", "ε60", "ε120"];
  const cx = 210;
  const cy = 164;
  const length = 112;

  return (
    <svg className="rosette-svg" viewBox="0 0 420 320" role="img" aria-label={`${type} strain rosette with gauges at ${angles.join(", ")} degrees`}>
      <defs>
        <marker id="rosette-axis-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#94a3b8" />
        </marker>
      </defs>
      <circle cx={cx} cy={cy} r="126" className="rosette-guide-circle" />
      <line x1="48" y1={cy} x2="372" y2={cy} className="rosette-axis" markerEnd="url(#rosette-axis-arrow)" />
      <line x1={cx} y1="282" x2={cx} y2="34" className="rosette-axis" markerEnd="url(#rosette-axis-arrow)" />
      <text x="378" y={cy + 5} className="rosette-axis-label">x</text>
      <text x={cx + 9} y="39" className="rosette-axis-label">y</text>
      {angles.map((angle, index) => {
        const x = cx + length * Math.cos(angle * DEG);
        const y = cy - length * Math.sin(angle * DEG);
        const backX = cx - 20 * Math.cos(angle * DEG);
        const backY = cy + 20 * Math.sin(angle * DEG);
        const labelX = cx + (length + 24) * Math.cos(angle * DEG);
        const labelY = cy - (length + 24) * Math.sin(angle * DEG);
        return (
          <g key={angle}>
            <line x1={backX} y1={backY} x2={x} y2={y} stroke={COLORS[index]} strokeWidth="9" strokeLinecap="round" opacity="0.9" />
            <line x1={backX} y1={backY} x2={x} y2={y} stroke="white" strokeWidth="2" strokeDasharray="3 7" strokeLinecap="round" opacity="0.75" />
            <circle cx={x} cy={y} r="5" fill={COLORS[index]} stroke="white" strokeWidth="2" />
            <text x={labelX} y={labelY + 5} textAnchor="middle" className="rosette-gauge-label" fill={COLORS[index]}>{labels[index]}</text>
            <text x={labelX} y={labelY + 22} textAnchor="middle" className="rosette-angle-label">{angle}°</text>
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r="10" fill="#fff" stroke="#94a3b8" strokeWidth="2" />
      <circle cx={cx} cy={cy} r="3" fill="#64748b" />
      <path d="M 278 164 A 68 68 0 0 0 258 116" className="rosette-ccw-arc" />
      <text x="282" y="112" className="rosette-ccw-label">CCW +</text>
    </svg>
  );
}
