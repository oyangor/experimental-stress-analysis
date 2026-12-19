"use client";

import { useEffect, useState } from "react";
import StressPanel from "./StressPanel";
import RosettePanel from "./RosettePanel";
import ValidationPanel from "./ValidationPanel";
import { InlineIcon } from "./ui";

type Tab = "stress" | "rosette" | "validation";

const TABS: { id: Tab; number: string; label: string; shortLabel: string }[] = [
  { id: "stress", number: "01", label: "2D stress analysis", shortLabel: "Stress" },
  { id: "rosette", number: "02", label: "Strain rosettes", shortLabel: "Rosettes" },
  { id: "validation", number: "03", label: "Validation", shortLabel: "Validation" },
];

function BrandMark() {
  return (
    <svg viewBox="0 0 44 44" width="42" height="42" aria-hidden="true">
      <rect x="1" y="1" width="42" height="42" rx="12" fill="url(#brand-gradient)" />
      <circle cx="22" cy="22" r="12" fill="none" stroke="white" strokeWidth="2" opacity="0.95" />
      <path d="M8 22h28M22 8v28" stroke="white" strokeWidth="1.4" opacity="0.55" />
      <path d="M22 22 31 15" stroke="#67e8f9" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="31" cy="15" r="3.2" fill="#67e8f9" stroke="white" strokeWidth="1.2" />
      <defs><linearGradient id="brand-gradient" x1="4" y1="3" x2="40" y2="42"><stop stopColor="#2563eb" /><stop offset="1" stopColor="#0f766e" /></linearGradient></defs>
    </svg>
  );
}

export default function StressLab() {
  const [activeTab, setActiveTab] = useState<Tab>("stress");
  const [showMethods, setShowMethods] = useState(false);

  useEffect(() => {
    if (!showMethods) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowMethods(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [showMethods]);

  return (
    <div className="app-shell">
      <header className="topbar no-print">
        <div className="topbar-inner">
          <div className="brand">
            <BrandMark />
            <div><strong>STRESS<span>LAB</span></strong><small>EXPERIMENTAL STRESS ANALYSIS</small></div>
          </div>
          <div className="topbar-actions">
            <span className="course-badge"> STRESS ANALYSIS</span>
            <span className="year-badge">2026 / 2027</span>
            <button className="methods-button" onClick={() => setShowMethods(true)}><InlineIcon name="book" size={17} /> Methods & signs</button>
          </div>
        </div>
      </header>

      <nav className="tabbar no-print" aria-label="Analysis sections" role="tablist">
        <div className="tabbar-inner">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`tab-button ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="tab-number">{tab.number}</span>
              <span className="tab-full-label">{tab.label}</span>
              <span className="tab-short-label">{tab.shortLabel}</span>
            </button>
          ))}
          <div className="tabbar-meta"><span className="status-dot" /> Plane stress · SI units</div>
        </div>
      </nav>

      <main className="main-content">
        <div role="tabpanel" hidden={activeTab !== "stress"}><StressPanel /></div>
        <div role="tabpanel" hidden={activeTab !== "rosette"}><RosettePanel /></div>
        <div role="tabpanel" hidden={activeTab !== "validation"}><ValidationPanel /></div>
      </main>

      <footer className="footer no-print">
        <div><strong>StressLab</strong><span> Experimental Stress Analysis </span></div>
        <p>Dedan Kimathi University of Technology · BSc Mechatronic Engineering </p>
        <button onClick={() => setShowMethods(true)}>Conventions & assumptions</button>
      </footer>

      {showMethods && (
        <div className="modal-backdrop no-print" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowMethods(false); }}>
          <section className="methods-modal" role="dialog" aria-modal="true" aria-labelledby="methods-title">
            <div className="modal-header">
              <div><span className="eyebrow">REFERENCE</span><h2 id="methods-title">Methods, units & sign conventions</h2></div>
              <button className="modal-close" autoFocus onClick={() => setShowMethods(false)} aria-label="Close methods"><InlineIcon name="close" size={20} /></button>
            </div>
            <div className="modal-body">
              <div className="method-grid">
                <section>
                  <h3>2D stress</h3>
                  <ul>
                    <li>Normal stress is positive in <strong>tension</strong>; compression is negative.</li>
                    <li>Positive τxy acts in +y on the +x face and in +x on the +y face.</li>
                    <li>θ is measured <strong>CCW from +x to the plane normal n</strong>.</li>
                    <li>m is n rotated 90° CCW. Positive τn acts in +m on the +n face.</li>
                    <li>Mohr’s circle plots positive τn downward and uses 2θ for physical θ.</li>
                  </ul>
                  <code>σn = σx cos²θ + σy sin²θ + 2τxy sinθ cosθ</code>
                  <code>τn = −((σx − σy)/2)sin2θ + τxy cos2θ</code>
                </section>
                <section>
                  <h3>Strain rosettes</h3>
                  <ul>
                    <li>Rectangular gauges: 0°, 45°, 90°. Delta gauges: 0°, 60°, 120°.</li>
                    <li>Gauge angles are measured CCW from +x.</li>
                    <li>γxy is engineering shear strain; tensor shear is εxy = γxy/2.</li>
                    <li>Principal directions are reported in [0°, 180°). If R = 0, direction is undefined.</li>
                  </ul>
                  <code>εα = εx cos²α + εy sin²α + γxy sinα cosα</code>
                  <code>Rε = √[((εx − εy)/2)² + (γxy/2)²]</code>
                </section>
              </div>
              <section className="method-assumptions">
                <h3>Material model and units</h3>
                <div className="unit-table">
                  <span>Stress</span><strong>MPa</strong><span>Rosette strain</span><strong>µε (10⁻⁶)</strong><span>Young’s modulus</span><strong>GPa input → MPa calculation</strong><span>Angles</span><strong>degrees, CCW positive</strong>
                </div>
                <p>Isotropic linear elasticity, small strain and plane stress are assumed: σz = τxz = τyz = 0. Require E &gt; 0 and −1 &lt; ν &lt; 0.5. The out-of-plane principal stress is zero; τmax in the stress tab is specifically the maximum <strong>in-plane</strong> shear.</p>
              </section>
              <section className="method-assumptions">
                <h3>Plane-stress Hooke’s law</h3>
                <div className="modal-equations">
                  <code>σx = E(εx + νεy)/(1 − ν²)</code>
                  <code>σy = E(εy + νεx)/(1 − ν²)</code>
                  <code>τxy = Gγxy;　G = E/[2(1 + ν)]</code>
                  <code>σ1 = E(ε1 + νε2)/(1 − ν²);　σ2 = E(ε2 + νε1)/(1 − ν²)</code>
                </div>
              </section>
            </div>
            <div className="modal-footer"><span>All visualizations use the same calculation engine as the numerical results.</span><button className="button button-primary" onClick={() => setShowMethods(false)}>Got it</button></div>
          </section>
        </div>
      )}
    </div>
  );
}
