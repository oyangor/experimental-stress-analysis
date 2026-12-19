"use client";

import { useMemo, useState } from "react";
import { analyzeStress, normalize180 } from "@/lib/engineering";
import type { StressInput } from "@/lib/engineering";
import MohrCircle from "./MohrCircle";
import StressElement from "./StressElement";
import { formatAngle, formatValue, InlineIcon, NumberField, ResultCard } from "./ui";

const PRESETS: { name: string; values: StressInput }[] = [
  { name: "General", values: { sigmaX: 80, sigmaY: 20, tauXY: 30, thetaDeg: 30 } },
  { name: "Uniaxial", values: { sigmaX: 100, sigmaY: 0, tauXY: 0, thetaDeg: 30 } },
  { name: "Pure shear", values: { sigmaX: 0, sigmaY: 0, tauXY: 40, thetaDeg: 45 } },
];

export default function StressPanel() {
  const [input, setInput] = useState<StressInput>(PRESETS[0].values);
  const valid = Object.values(input).every(Number.isFinite);
  const result = useMemo(() => valid ? analyzeStress(input) : null, [input, valid]);
  const update = (field: keyof StressInput, value: number) => {
    setInput((current) => ({ ...current, [field]: value }));
  };
  const sliderAngle = normalize180(Number.isFinite(input.thetaDeg) ? input.thetaDeg : 0);

  return (
    <div className="panel-content">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">01 / TWO-DIMENSIONAL STRESS ANALYSIS</span>
          <h1>Stress transformation, <span>made visible.</span></h1>
          <p>Transform a plane-stress state, find its principal values, and explore any plane in real time.</p>
        </div>
        <div className="preset-group no-print" aria-label="Stress presets">
          <span>Load example</span>
          <div>
            {PRESETS.map((preset) => (
              <button key={preset.name} className="button button-secondary button-small" onClick={() => setInput({ ...preset.values })}>
                {preset.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="stress-layout">
        <aside className="card input-card">
          <div className="card-heading">
            <div>
              <span className="section-kicker">INPUTS</span>
              <h2>Stress state & plane</h2>
            </div>
            <span className="unit-badge">MPa · degrees</span>
          </div>
          <div className="field-stack">
            <NumberField label="Normal stress, x" symbol={<>σ<sub>x</sub></>} unit="MPa" value={input.sigmaX} onChange={(value) => update("sigmaX", value)} />
            <NumberField label="Normal stress, y" symbol={<>σ<sub>y</sub></>} unit="MPa" value={input.sigmaY} onChange={(value) => update("sigmaY", value)} />
            <NumberField label="Shear stress" symbol={<>τ<sub>xy</sub></>} unit="MPa" value={input.tauXY} onChange={(value) => update("tauXY", value)} />
            <div className="field-divider" />
            <NumberField label="Selected plane normal" symbol="θ" unit="deg" value={input.thetaDeg} onChange={(value) => update("thetaDeg", value)} hint="Counterclockwise from +x; any angle is accepted." />
            <div className="angle-slider no-print">
              <input
                aria-label="Selected plane angle slider"
                type="range"
                min="0"
                max="180"
                step="1"
                value={sliderAngle}
                onChange={(event) => update("thetaDeg", Number(event.target.value))}
              />
              <div><span>0°</span><span>90°</span><span>180°</span></div>
            </div>
          </div>
          {!valid && <div className="error-message">Enter a finite numeric value in every stress field.</div>}
          <div className="convention-note">
            <InlineIcon name="info" size={17} />
            <div><strong>Sign convention</strong><p>Tension is positive. Positive τxy acts in +y on the +x face and in +x on the +y face.</p></div>
          </div>
        </aside>

        <div className="results-stack">
          <section className="card results-card">
            <div className="card-heading">
              <div>
                <span className="section-kicker">CALCULATED RESULTS</span>
                <h2>Principal & maximum shear stresses</h2>
              </div>
              <span className="live-badge"><span /> Live</span>
            </div>
            <div className="metric-grid metric-grid-four">
              <ResultCard label="Major principal" symbol={<>σ<sub>1</sub></>} value={result?.sigma1 ?? null} unit="MPa" tone="blue" />
              <ResultCard label="Minor principal" symbol={<>σ<sub>2</sub></>} value={result?.sigma2 ?? null} unit="MPa" tone="orange" />
              <ResultCard label="Max in-plane shear" symbol={<>τ<sub>max</sub></>} value={result?.tauMax ?? null} unit="MPa" tone="teal" />
              <ResultCard label="Mohr radius" symbol="R" value={result?.radius ?? null} unit="MPa" />
            </div>
            <div className="direction-grid">
              <div><span>σ1 principal direction</span><strong>{formatAngle(result?.thetaP1)}</strong><small>CCW from +x</small></div>
              <div><span>σ2 principal direction</span><strong>{formatAngle(result?.thetaP2)}</strong><small>90° from σ1 direction</small></div>
              <div><span>Maximum-shear planes</span><strong className="direction-small">
                {result?.thetaTauPositive == null ? "Undefined (R = 0)" : `${formatValue(result.thetaTauPositive, 2)}° / ${formatValue(result.thetaTauNegative, 2)}°`}
              </strong><small>θp1 − 45° / θp1 + 45°</small></div>
            </div>
            {result?.radius === 0 && <p className="inline-note">R = 0: every in-plane direction is principal, so a unique principal direction does not exist.</p>}
          </section>

          <section className="card results-card selected-plane-card">
            <div className="card-heading">
              <div>
                <span className="section-kicker">SELECTED PLANE · θ = {formatValue(sliderAngle, 1)}°</span>
                <h2>Transformed stress components</h2>
              </div>
              <span className="plane-chip">n–m axes</span>
            </div>
            <div className="metric-grid metric-grid-three">
              <ResultCard label="Normal on n plane" symbol={<>σ<sub>n</sub></>} value={result?.sigmaN ?? null} unit="MPa" tone="blue" />
              <ResultCard label="Normal on m plane" symbol={<>σ<sub>m</sub></>} value={result?.sigmaM ?? null} unit="MPa" />
              <ResultCard label="Shear τnm" symbol={<>τ<sub>n</sub></>} value={result?.tauN ?? null} unit="MPa" tone="teal" />
            </div>
            <p className="result-footnote">m is n rotated 90° CCW. Positive τn acts in +m on the +n face. σn + σm = σx + σy.</p>
          </section>
        </div>
      </div>

      {result && (
        <div className="visual-grid">
          <MohrCircle input={input} result={result} onThetaChange={(angle) => update("thetaDeg", angle)} />
          <StressElement input={input} result={result} />
        </div>
      )}

      <details className="card equation-card">
        <summary><span><InlineIcon name="book" size={18} /> Transformation equations & conventions</span><span className="summary-action">Show details</span></summary>
        <div className="equation-content">
          <div className="equation-grid">
            <div><span>Mohr center and radius</span><code>C = (σx + σy)/2<br />R = √[((σx − σy)/2)² + τxy²]</code></div>
            <div><span>Principal stresses</span><code>σ1,2 = C ± R<br />θp1 = ½ atan2(τxy, (σx − σy)/2)</code></div>
            <div><span>Normal stress on n plane</span><code>σn = σx cos²θ + σy sin²θ<br />　　 + 2τxy sinθ cosθ</code></div>
            <div><span>Shear stress on n plane</span><code>τn = −((σx − σy)/2) sin2θ<br />　　 + τxy cos2θ</code></div>
          </div>
          <div className="convention-list">
            <strong>Reading the results</strong>
            <ul>
              <li>θ is the angle of the <strong>plane normal n</strong>, not the angle of the plane trace.</li>
              <li>Principal directions are reported in [0°, 180°) because directions are 180° periodic.</li>
              <li>On Mohr’s circle, positive τn is plotted downward; a physical CCW θ appears as CCW 2θ.</li>
              <li>τmax is the maximum <strong>in-plane</strong> shear, not the absolute 3D maximum shear.</li>
            </ul>
          </div>
        </div>
      </details>
    </div>
  );
}
