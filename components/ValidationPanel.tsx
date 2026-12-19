"use client";

import { useMemo } from "react";
import { getValidationCases, rowPassed, validationCasePassed } from "@/lib/validation";
import { InlineIcon } from "./ui";

export default function ValidationPanel() {
  const cases = useMemo(() => getValidationCases(), []);
  const totalChecks = cases.reduce((sum, item) => sum + item.rows.length, 0);
  const passedChecks = cases.reduce((sum, item) => sum + item.rows.filter(rowPassed).length, 0);
  const passedCases = cases.filter(validationCasePassed).length;
  const allPassed = passedCases === cases.length;

  return (
    <div className="panel-content validation-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">03 / VALIDATION & VERIFICATION</span>
          <h1>Independent checks. <span>Documented results.</span></h1>
          <p>Fixed hand-calculation answers are compared with the live calculation engine—never with a second copy of the same output.</p>
        </div>
        <div className="panel-actions no-print">
          <a className="button button-secondary" href="/api/validation-report?format=pdf" download="EMT5203_Validation_Report.pdf">
            <InlineIcon name="download" size={17} /> Download PDF
          </a>
          <a className="button button-primary" href="/api/validation-report?format=docx" download="EMT5203_Validation_Report.docx">
            <InlineIcon name="download" size={17} /> Download Word
          </a>
        </div>
      </div>

      <section className={`validation-summary ${allPassed ? "is-passing" : "is-failing"}`} aria-live="polite">
        <div className="validation-score-icon"><InlineIcon name={allPassed ? "check" : "info"} size={28} /></div>
        <div className="validation-score-copy">
          <span>{allPassed ? "ALL VALIDATION SCENARIOS PASSED" : "VALIDATION REQUIRES ATTENTION"}</span>
          <h2>{passedCases} / {cases.length} scenarios <i /> {passedChecks} / {totalChecks} numerical checks</h2>
          <p>Two 2D stress cases + one rectangular rosette + one delta rosette. Absolute tolerance: 1 × 10⁻⁸ in each stated unit.</p>
        </div>
        <div className="validation-score-ring"><strong>{Math.round(100 * passedChecks / totalChecks)}%</strong><span>checks passed</span></div>
      </section>

      <div className="validation-method-note">
        <InlineIcon name="book" size={19} />
        <p><strong>Independent method:</strong> expected values are fixed constants derived from the hand calculations shown below. Computed values are generated separately by <code>lib/engineering.ts</code>. The downloaded Word and PDF reports include every input, calculation step, result and error.</p>
      </div>

      <div className="validation-list">
        {cases.map((validationCase, caseIndex) => {
          const casePassed = validationCasePassed(validationCase);
          return (
            <article className="card validation-card" key={validationCase.id}>
              <div className="validation-card-header">
                <div className="validation-case-number">{String(caseIndex + 1).padStart(2, "0")}</div>
                <div>
                  <span className="section-kicker">{validationCase.category}</span>
                  <h2>{validationCase.title}</h2>
                  <p>{validationCase.subtitle}</p>
                </div>
                <span className={`status-pill ${casePassed ? "pass" : "fail"}`}><InlineIcon name={casePassed ? "check" : "close"} size={14} /> {casePassed ? "PASS" : "FAIL"}</span>
              </div>

              <div className="validation-inputs">
                <span>INPUTS</span>
                <div>{validationCase.inputs.map((input) => <code key={input}>{input}</code>)}</div>
              </div>

              <div className="table-scroll">
                <table className="validation-table">
                  <thead><tr><th>Quantity</th><th>Expected</th><th>Computed</th><th>Absolute error</th><th>Unit</th><th>Result</th></tr></thead>
                  <tbody>
                    {validationCase.rows.map((item) => {
                      const pass = rowPassed(item);
                      const error = Math.abs(item.computed - item.expected);
                      return (
                        <tr key={`${item.symbol}-${item.quantity}`}>
                          <td><strong>{item.symbol}</strong><span>{item.quantity}</span></td>
                          <td>{item.expected.toFixed(6)}</td>
                          <td>{Number.isFinite(item.computed) ? item.computed.toFixed(6) : "Undefined"}</td>
                          <td>{Number.isFinite(error) ? error.toExponential(2) : "—"}</td>
                          <td>{item.unit}</td>
                          <td><span className={`table-status ${pass ? "pass" : "fail"}`}>{pass ? "PASS" : "FAIL"}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <details className="hand-calculation">
                <summary><span><InlineIcon name="book" size={17} /> Independent hand calculation</span><span className="summary-action">Show working</span></summary>
                <ol>{validationCase.handCalculations.map((step) => <li key={step}>{step}</li>)}</ol>
              </details>
            </article>
          );
        })}
      </div>

      <div className="assumption-strip validation-footer-note">
        <InlineIcon name="info" size={18} />
        <p>Small floating-point differences are expected. A scenario passes only when <strong>every</strong> quantity is within its stated absolute tolerance. Angular results use the same [0°, 180°) convention as the analysis tabs.</p>
      </div>
    </div>
  );
}
