"use client";

import { useMemo, useState } from "react";
import { analyzeRosette, validateRosetteInput } from "@/lib/engineering";
import type { RosetteInput, RosetteType } from "@/lib/engineering";
import RosetteDiagram from "./RosetteDiagram";
import { formatAngle, formatValue, InlineIcon, NumberField, ResultCard } from "./ui";

type NumericField = "gauge1Micro" | "gauge2Micro" | "gauge3Micro" | "youngsModulusGPa" | "poissonRatio";

const EXAMPLES: Record<RosetteType, RosetteInput> = {
  rectangular: { type: "rectangular", gauge1Micro: 800, gauge2Micro: 900, gauge3Micro: 200, youngsModulusGPa: 200, poissonRatio: 0.3 },
  delta: { type: "delta", gauge1Micro: 600, gauge2Micro: 400, gauge3Micro: 200, youngsModulusGPa: 200, poissonRatio: 0.3 },
};

export default function RosettePanel() {
  const [input, setInput] = useState<RosetteInput>(EXAMPLES.rectangular);
  const error = validateRosetteInput(input);
  const result = useMemo(() => error ? null : analyzeRosette(input), [input, error]);
  const angles = input.type === "rectangular" ? [0, 45, 90] : [0, 60, 120];
  const gaugeLabels = input.type === "rectangular" ? ["ε0", "ε45", "ε90"] : ["ε0", "ε60", "ε120"];
  const updateNumber = (field: NumericField, value: number) => {
    setInput((current) => ({ ...current, [field]: value }));
  };
  const gaugeValues = [input.gauge1Micro, input.gauge2Micro, input.gauge3Micro];
  const gaugeFields: NumericField[] = ["gauge1Micro", "gauge2Micro", "gauge3Micro"];

  return (
    <div className="panel-content">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">02 / STRAIN ROSETTE ANALYSIS</span>
          <h1>From gauge readings to <span>principal states.</span></h1>
          <p>Reduce rectangular or delta rosette measurements, then apply isotropic plane-stress elasticity.</p>
        </div>
        <button className="button button-secondary no-print" onClick={() => setInput((current) => ({ ...EXAMPLES[current.type] }))}>
          <InlineIcon name="reset" size={16} /> Reset example
        </button>
      </div>

      <div className="rosette-type-switch no-print" aria-label="Rosette type">
        <button className={input.type === "rectangular" ? "active" : ""} onClick={() => setInput((current) => ({ ...current, type: "rectangular" }))}>
          <span className="type-icon rectangular-icon"><i /><i /><i /></span>
          <span><strong>Rectangular rosette</strong><small>0° · 45° · 90°</small></span>
        </button>
        <button className={input.type === "delta" ? "active" : ""} onClick={() => setInput((current) => ({ ...current, type: "delta" }))}>
          <span className="type-icon delta-icon"><i /><i /><i /></span>
          <span><strong>Delta rosette</strong><small>0° · 60° · 120°</small></span>
        </button>
      </div>

      <div className="rosette-layout">
        <aside className="card input-card">
          <div className="card-heading">
            <div>
              <span className="section-kicker">MEASUREMENTS & MATERIAL</span>
              <h2>{input.type === "rectangular" ? "Rectangular" : "Delta"} rosette</h2>
            </div>
            <span className="unit-badge">µε · GPa</span>
          </div>
          <div className="field-stack">
            {gaugeValues.map((value, index) => (
              <NumberField
                key={gaugeFields[index]}
                label={`Gauge at ${angles[index]}°`}
                symbol={gaugeLabels[index]}
                unit="µε"
                value={value}
                onChange={(next) => updateNumber(gaugeFields[index], next)}
              />
            ))}
            <div className="field-divider" />
            <NumberField label="Young’s modulus" symbol="E" unit="GPa" min={0} value={input.youngsModulusGPa} onChange={(value) => updateNumber("youngsModulusGPa", value)} />
            <NumberField label="Poisson’s ratio" symbol="ν" unit="—" min={-0.99} max={0.49} step={0.01} value={input.poissonRatio} onChange={(value) => updateNumber("poissonRatio", value)} hint="Stable isotropic range: −1 < ν < 0.5." />
          </div>
          <div className="material-presets no-print">
            <span>Material examples</span>
            <div>
              <button className="button button-secondary button-small" onClick={() => setInput((current) => ({ ...current, youngsModulusGPa: 200, poissonRatio: 0.3 }))}>Steel</button>
              <button className="button button-secondary button-small" onClick={() => setInput((current) => ({ ...current, youngsModulusGPa: 70, poissonRatio: 0.33 }))}>Aluminium</button>
            </div>
          </div>
          {error && <div className="error-message">{error}</div>}
          <div className="convention-note">
            <InlineIcon name="info" size={17} />
            <div><strong>Strain convention</strong><p>Enter normal gauge strains in microstrain. γxy is <strong>engineering</strong> shear strain; the tensor component is εxy = γxy/2.</p></div>
          </div>
        </aside>

        <div className="results-stack">
          <section className="card results-card">
            <div className="card-heading">
              <div><span className="section-kicker">STRAIN TRANSFORMATION</span><h2>Normal & shear components</h2></div>
              <span className="live-badge"><span /> Live</span>
            </div>
            <div className="metric-grid metric-grid-three">
              <ResultCard label="Normal strain x" symbol={<>ε<sub>x</sub></>} value={result?.epsilonXMicro ?? null} unit="µε" tone="blue" />
              <ResultCard label="Normal strain y" symbol={<>ε<sub>y</sub></>} value={result?.epsilonYMicro ?? null} unit="µε" tone="blue" />
              <ResultCard label="Engineering shear" symbol={<>γ<sub>xy</sub></>} value={result?.gammaXYMicro ?? null} unit="µε" tone="teal" />
            </div>
          </section>

          <section className="card results-card">
            <div className="card-heading">
              <div><span className="section-kicker">PRINCIPAL STRAINS</span><h2>Magnitude & direction</h2></div>
              <span className="plane-chip">εxy = γxy/2</span>
            </div>
            <div className="metric-grid metric-grid-four">
              <ResultCard label="Major principal" symbol={<>ε<sub>1</sub></>} value={result?.epsilon1Micro ?? null} unit="µε" tone="blue" />
              <ResultCard label="Minor principal" symbol={<>ε<sub>2</sub></>} value={result?.epsilon2Micro ?? null} unit="µε" tone="orange" />
              <ResultCard label="Strain circle radius" symbol={<>R<sub>ε</sub></>} value={result?.epsilonRadiusMicro ?? null} unit="µε" />
              <ResultCard label="Max engineering shear" symbol={<>γ<sub>max</sub></>} value={result ? 2 * result.epsilonRadiusMicro : null} unit="µε" tone="teal" />
            </div>
            <div className="direction-grid direction-grid-two">
              <div><span>ε1 principal direction</span><strong>{formatAngle(result?.thetaP1)}</strong><small>CCW from +x</small></div>
              <div><span>ε2 principal direction</span><strong>{formatAngle(result?.thetaP2)}</strong><small>90° from ε1 direction</small></div>
            </div>
          </section>

          <section className="card results-card">
            <div className="card-heading">
              <div><span className="section-kicker">ISOTROPIC PLANE STRESS</span><h2>Calculated stress state</h2></div>
              <span className="unit-badge">MPa</span>
            </div>
            <div className="metric-grid metric-grid-five">
              <ResultCard label="Normal stress x" symbol={<>σ<sub>x</sub></>} value={result?.sigmaX ?? null} unit="MPa" />
              <ResultCard label="Normal stress y" symbol={<>σ<sub>y</sub></>} value={result?.sigmaY ?? null} unit="MPa" />
              <ResultCard label="Shear stress" symbol={<>τ<sub>xy</sub></>} value={result?.tauXY ?? null} unit="MPa" tone="teal" />
              <ResultCard label="Major principal" symbol={<>σ<sub>1</sub></>} value={result?.sigma1 ?? null} unit="MPa" tone="blue" />
              <ResultCard label="Minor principal" symbol={<>σ<sub>2</sub></>} value={result?.sigma2 ?? null} unit="MPa" tone="orange" />
            </div>
            <p className="result-footnote">G = {formatValue(result?.shearModulusMPa)} MPa · σz = τxz = τyz = 0 · Stress and strain principal directions coincide for an isotropic material.</p>
          </section>
        </div>
      </div>

      <div className="rosette-bottom-grid">
        <section className="card visual-card rosette-diagram-card">
          <div className="card-heading">
            <div><span className="section-kicker">GAUGE GEOMETRY</span><h2>{angles.join("° · ")}° arrangement</h2></div>
            <span className="angle-badge">CCW positive</span>
          </div>
          <RosetteDiagram type={input.type} />
          <div className="rosette-gauge-legend">
            {gaugeLabels.map((label, index) => <span key={label}><i style={{ background: ["#2563eb", "#0f766e", "#d97706"][index] }} />{label} = {formatValue(gaugeValues[index], 2)} µε</span>)}
          </div>
        </section>

        <section className="card formula-card">
          <div className="card-heading"><div><span className="section-kicker">REDUCTION EQUATIONS</span><h2>How the gauges are combined</h2></div></div>
          <div className="rosette-formulas">
            {input.type === "rectangular" ? (
              <><code>εx = ε0</code><code>εy = ε90</code><code>γxy = 2ε45 − ε0 − ε90</code></>
            ) : (
              <><code>εx = ε0</code><code>εy = (2ε60 + 2ε120 − ε0)/3</code><code>γxy = 2(ε60 − ε120)/√3</code></>
            )}
          </div>
          <div className="formula-divider" />
          <div className="rosette-formulas">
            <code>Cε = (εx + εy)/2</code>
            <code>Rε = √[((εx − εy)/2)² + (γxy/2)²]</code>
            <code>ε1,2 = Cε ± Rε</code>
            <code>θp1 = ½ atan2(γxy/2, (εx − εy)/2)</code>
          </div>
          <div className="formula-divider" />
          <div className="rosette-formulas">
            <code>σx = E(εx + νεy)/(1 − ν²)</code>
            <code>σy = E(εy + νεx)/(1 − ν²)</code>
            <code>τxy = Gγxy,　 G = E/[2(1 + ν)]</code>
            <code>σ1,2 = E(ε1,2 + νε2,1)/(1 − ν²)</code>
          </div>
          <p className="result-footnote">Strain values are converted from µε to dimensionless strain before applying Hooke’s law; E is converted from GPa to MPa.</p>
        </section>
      </div>

      <div className="assumption-strip">
        <InlineIcon name="info" size={18} />
        <p><strong>Assumptions:</strong> isotropic linear elasticity · small strains · plane stress · gauges aligned exactly with their stated directions · same material properties in all directions.</p>
      </div>
    </div>
  );
}
