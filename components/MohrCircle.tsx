"use client";

import { useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { DEG, normalize180 } from "@/lib/engineering";
import type { StressInput, StressResult } from "@/lib/engineering";
import { formatValue, InlineIcon } from "./ui";

const W = 680;
const H = 470;
const M = { left: 72, right: 28, top: 40, bottom: 66 };

type Props = {
  input: StressInput;
  result: StressResult;
  onThetaChange: (angle: number) => void;
};

function ticks(min: number, max: number, count = 5) {
  return Array.from({ length: count }, (_, index) => min + (max - min) * index / (count - 1));
}

function tickLabel(value: number) {
  const absolute = Math.abs(value);
  if (absolute >= 1000) return value.toFixed(0);
  if (absolute >= 100) return value.toFixed(1);
  return value.toFixed(2);
}

export default function MohrCircle({ input, result, onThetaChange }: Props) {
  const dragging = useRef(false);
  const sigmaValues = [
    0, input.sigmaX, input.sigmaY, result.sigma1, result.sigma2,
    result.center, result.sigmaN, result.sigmaM,
  ];
  const tauValues = [0, result.radius, -result.radius, input.tauXY, -input.tauXY, result.tauN];
  let minSigma = Math.min(...sigmaValues);
  let maxSigma = Math.max(...sigmaValues);
  let minTau = Math.min(...tauValues);
  let maxTau = Math.max(...tauValues);
  const sigmaPadding = Math.max((maxSigma - minSigma) * 0.14, result.radius * 0.12, 1);
  const tauPadding = Math.max((maxTau - minTau) * 0.18, result.radius * 0.18, 1);
  minSigma -= sigmaPadding;
  maxSigma += sigmaPadding;
  minTau -= tauPadding;
  maxTau += tauPadding;

  const availableW = W - M.left - M.right;
  const availableH = H - M.top - M.bottom;
  const rangeSigma = maxSigma - minSigma;
  const rangeTau = maxTau - minTau;
  const scale = Math.min(availableW / rangeSigma, availableH / rangeTau);
  const offsetX = M.left + (availableW - rangeSigma * scale) / 2 - minSigma * scale;
  const offsetY = M.top + (availableH - rangeTau * scale) / 2 - minTau * scale;
  const X = (sigma: number) => offsetX + sigma * scale;
  const Y = (tau: number) => offsetY + tau * scale; // positive shear is plotted downward

  const centerX = X(result.center);
  const centerY = Y(0);
  const radiusPixels = result.radius * scale;
  const pointX = { sigma: input.sigmaX, tau: input.tauXY };
  const pointY = { sigma: input.sigmaY, tau: -input.tauXY };
  const pointP = { sigma: result.sigmaN, tau: result.tauN };
  const referenceAngle = Math.atan2(-pointX.tau, pointX.sigma - result.center);
  const selectedAngle = Math.atan2(-pointP.tau, pointP.sigma - result.center);
  const rawDelta = selectedAngle - referenceAngle;
  const delta = ((rawDelta % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const arcRadius = Math.max(24, Math.min(66, radiusPixels * 0.38));
  const arcStart = {
    x: centerX + arcRadius * Math.cos(referenceAngle),
    y: centerY - arcRadius * Math.sin(referenceAngle),
  };
  const arcEndAngle = referenceAngle + delta;
  const arcEnd = {
    x: centerX + arcRadius * Math.cos(arcEndAngle),
    y: centerY - arcRadius * Math.sin(arcEndAngle),
  };
  const arcMid = referenceAngle + delta / 2;
  const arcLabel = {
    x: centerX + (arcRadius + 20) * Math.cos(arcMid),
    y: centerY - (arcRadius + 20) * Math.sin(arcMid),
  };

  const updateFromPointer = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (result.radius <= 1e-12) return;
    const rectangle = event.currentTarget.getBoundingClientRect();
    const screenX = (event.clientX - rectangle.left) * W / rectangle.width;
    const screenY = (event.clientY - rectangle.top) * H / rectangle.height;
    const sigma = (screenX - offsetX) / scale;
    const tau = (screenY - offsetY) / scale;
    const dx = sigma - result.center;
    const dy = tau;
    if (Math.hypot(dx, dy) < 1e-10) return;
    const pointerAngle = Math.atan2(-dy, dx);
    const theta = normalize180((pointerAngle - referenceAngle) / (2 * DEG));
    onThetaChange(normalize180(Math.round(theta * 10) / 10));
  };

  const sigmaTicks = ticks(minSigma, maxSigma);
  const tauTicks = ticks(minTau, maxTau);
  const normalizedTheta = normalize180(input.thetaDeg);

  return (
    <section className="card visual-card mohr-card">
      <div className="card-heading">
        <div>
          <span className="section-kicker">INTERACTIVE CONSTRUCTION</span>
          <h2>Mohr’s circle</h2>
        </div>
        <span className="live-badge"><span /> Live</span>
      </div>
      <p className="card-description">
        Drag around the circle or use the angle slider. Point <strong>P</strong> represents your selected plane.
      </p>
      <svg
        className={`mohr-svg ${result.radius > 1e-12 ? "is-draggable" : ""}`}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Interactive Mohr circle. Center ${formatValue(result.center)} MPa, radius ${formatValue(result.radius)} MPa. Selected plane ${formatValue(normalizedTheta, 1)} degrees.`}
        onPointerDown={(event) => {
          if (result.radius <= 1e-12) return;
          dragging.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          updateFromPointer(event);
        }}
        onPointerMove={(event) => {
          if (dragging.current) updateFromPointer(event);
        }}
        onPointerUp={(event) => {
          dragging.current = false;
          if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
        }}
        onPointerCancel={() => { dragging.current = false; }}
      >
        <defs>
          <marker id="mohr-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#64748b" />
          </marker>
          <filter id="point-shadow" x="-100%" y="-100%" width="300%" height="300%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.22" />
          </filter>
        </defs>

        {sigmaTicks.map((tick) => (
          <g key={`sigma-${tick}`}>
            <line x1={X(tick)} y1={M.top} x2={X(tick)} y2={H - M.bottom} className="chart-grid" />
            <text x={X(tick)} y={H - M.bottom + 24} textAnchor="middle" className="chart-tick">{tickLabel(tick)}</text>
          </g>
        ))}
        {tauTicks.map((tick) => (
          <g key={`tau-${tick}`}>
            <line x1={M.left} y1={Y(tick)} x2={W - M.right} y2={Y(tick)} className="chart-grid" />
            <text x={M.left - 12} y={Y(tick) + 4} textAnchor="end" className="chart-tick">{tickLabel(tick)}</text>
          </g>
        ))}

        <line x1={M.left} y1={Y(0)} x2={W - M.right + 8} y2={Y(0)} className="chart-axis" markerEnd="url(#mohr-arrow)" />
        <line x1={X(0)} y1={H - M.bottom} x2={X(0)} y2={M.top - 8} className="chart-axis" markerEnd="url(#mohr-arrow)" />
        <text x={W - M.right} y={H - 18} textAnchor="end" className="chart-axis-title">Normal stress σ (MPa) · tension →</text>
        <text x={18} y={M.top + 4} className="chart-axis-title">τ (MPa)</text>
        <text x={M.left + 8} y={M.top + 18} className="chart-note">+τ plotted downward</text>

        <circle cx={centerX} cy={centerY} r={Math.max(radiusPixels, 0.1)} className="mohr-circle" />
        <line x1={X(pointX.sigma)} y1={Y(pointX.tau)} x2={X(pointY.sigma)} y2={Y(pointY.tau)} className="mohr-diameter" />
        <line x1={centerX} y1={centerY} x2={X(pointP.sigma)} y2={Y(pointP.tau)} className="mohr-radius-line" />
        <line x1={X(pointP.sigma)} y1={Y(pointP.tau)} x2={X(pointP.sigma)} y2={Y(0)} className="mohr-projection" />

        {result.radius > 1e-12 && delta > 0.0001 && (
          <g>
            <path
              d={`M ${arcStart.x} ${arcStart.y} A ${arcRadius} ${arcRadius} 0 ${delta > Math.PI ? 1 : 0} 0 ${arcEnd.x} ${arcEnd.y}`}
              className="mohr-angle-arc"
            />
            <text x={arcLabel.x} y={arcLabel.y} textAnchor="middle" className="mohr-angle-label">2θ = {formatValue(normalizedTheta * 2, 1)}°</text>
          </g>
        )}

        <g className="chart-point principal-point">
          <circle cx={X(result.sigma1)} cy={Y(0)} r="5" />
          <text x={X(result.sigma1)} y={Y(0) - 13} textAnchor="middle">σ1</text>
        </g>
        <g className="chart-point principal-point">
          <circle cx={X(result.sigma2)} cy={Y(0)} r="5" />
          <text x={X(result.sigma2)} y={Y(0) + 22} textAnchor="middle">σ2</text>
        </g>
        <g className="chart-point reference-point">
          <circle cx={X(pointX.sigma)} cy={Y(pointX.tau)} r="5" />
          <text x={X(pointX.sigma) + 10} y={Y(pointX.tau) - 10}>X · 0°</text>
        </g>
        <g className="chart-point reference-point">
          <circle cx={X(pointY.sigma)} cy={Y(pointY.tau)} r="5" />
          <text x={X(pointY.sigma) + 10} y={Y(pointY.tau) + 18}>Y · 90°</text>
        </g>
        <g className="chart-point center-point">
          <circle cx={centerX} cy={centerY} r="4" />
          <text x={centerX + 8} y={centerY - 9}>C</text>
        </g>
        <g className="chart-point selected-point" filter="url(#point-shadow)">
          <circle cx={X(pointP.sigma)} cy={Y(pointP.tau)} r="8" />
          <circle cx={X(pointP.sigma)} cy={Y(pointP.tau)} r="3" className="selected-point-core" />
          <text x={X(pointP.sigma) + 13} y={Y(pointP.tau) - 13}>P · θ = {formatValue(normalizedTheta, 1)}°</text>
        </g>
      </svg>
      <div className="chart-legend">
        <span><i className="legend-dot reference" /> Reference planes X, Y</span>
        <span><i className="legend-dot selected" /> Selected plane P</span>
        <span><i className="legend-dot principal" /> Principal stresses</span>
      </div>
      <div className="drag-hint"><InlineIcon name="drag" size={16} /> Physical rotation θ corresponds to <strong>2θ on Mohr’s circle</strong>.</div>
      <div className="circle-equations">
        <span>C = <strong>{formatValue(result.center)} MPa</strong></span>
        <span>R = <strong>{formatValue(result.radius)} MPa</strong></span>
        <span>σn = <strong>{formatValue(result.sigmaN)} MPa</strong></span>
        <span>τn = <strong>{formatValue(result.tauN)} MPa</strong></span>
      </div>
    </section>
  );
}
