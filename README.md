# StressLab — EMT 5203 Experimental Stress Analysis

**Dedan Kimathi University of Technology**  
**BSc Mechatronic Engineering · Academic Year 2026/2027 · Practical CAT 1**

StressLab is an interactive website for learning and checking **two-dimensional stress transformation** and **strain-rosette analysis**. It calculates engineering results, draws interactive diagrams, compares the calculations with independent hand-worked examples, and generates Word and PDF reports.

- **Source code:** https://github.com/oyangor/experimental-stress-analysis
- **Live website:** https://experimental-stress-analysis.vercel.app

## 1. How the website works

The main calculation flow is:

```text
User inputs → engineering calculation engine → numerical results and SVG diagrams
            → independent validation checks → downloadable Word/PDF report
```

The website has three main tabs.

### Tab 1 — 2D stress analysis

1. Enter the normal stresses `σx` and `σy`, shear stress `τxy`, and selected angle `θ`, or choose **Load example**.
2. The website calculates the Mohr-circle center and radius, principal stresses, principal directions, maximum in-plane shear, and stresses on the selected and perpendicular planes.
3. **Mohr’s circle** displays the reference points, principal points, selected point P, and the `2θ` angle arc.
4. Drag around Mohr’s circle or move the angle slider. The angle, numerical results, circle, and rotated stress element all update together.
5. The **rotated stress element** shows the original element as a dashed square and the rotated element as a solid square, with normal and shear arrows.

### Tab 2 — Strain rosettes

1. Choose a **rectangular rosette** (`0°, 45°, 90°`) or **delta rosette** (`0°, 60°, 120°`).
2. Enter the three gauge readings, Young’s modulus `E`, and Poisson’s ratio `ν`.
3. The website reduces the readings to `εx`, `εy`, and engineering shear strain `γxy`.
4. It then calculates principal strains, principal directions, maximum in-plane engineering shear, and the corresponding plane-stress values `σx`, `σy`, `τxy`, `σ1`, and `σ2`.
5. The gauge diagram updates to show the selected rosette arrangement and readings.

### Tab 3 — Validation and reports

1. The Validation tab runs four fixed examples: two stress cases, one rectangular rosette, and one delta rosette.
2. Each row compares an independently hand-calculated **expected** value with the website’s **computed** value.
3. The website displays the absolute error, unit, tolerance, and PASS/FAIL result. Expand **Independent hand calculation** to see the working.
4. The complete set contains **36 numerical checks** across four scenarios.
5. **Download Word** and **Download PDF** request a complete report from the server, including the inputs, equations, hand working, results, errors, and validation status.

The **Methods & signs** button opens a reference for the equations and conventions used throughout the website.

## 2. Stress-analysis equations

For an in-plane stress state `σx`, `σy`, and `τxy`, define:

```text
C = (σx + σy) / 2
A = (σx − σy) / 2
R = √(A² + τxy²)
```

`C` is the Mohr-circle center and `R` is its radius.

### Principal stresses and directions

```text
σ1 = C + R
σ2 = C − R

θp1 = ½ atan2(τxy, A)
θp2 = normalize180(θp1 + 90°)
```

`atan2` is used instead of a single-argument arctangent so that the correct quadrant is preserved.

### Maximum in-plane shear

```text
τmax = R

θ(τn = +R) = normalize180(θp1 − 45°)
θ(τn = −R) = normalize180(θp1 + 45°)
```

This is maximum **in-plane** shear, not the absolute three-dimensional maximum shear.

### Stresses on a selected plane

For a plane whose normal n is at angle `θ`:

```text
σn = σx cos²θ + σy sin²θ + 2τxy sinθ cosθ

σm = σx sin²θ + σy cos²θ − 2τxy sinθ cosθ

τn = −A sin(2θ) + τxy cos(2θ)
```

Useful verification identities are:

```text
σn + σm = σx + σy = σ1 + σ2
R² = ((σn − σm)/2)² + τn²
```

## 3. Strain-rosette equations

### General gauge transformation

An ideal gauge at angle `α` measures:

```text
εα = εx cos²α + εy sin²α + γxy sinα cosα
```

Here `γxy` is **engineering shear strain**. Tensor shear strain is `εxy = γxy/2`.

### Rectangular rosette — 0°, 45°, 90°

```text
εx  = ε0
εy  = ε90
γxy = 2ε45 − ε0 − ε90
```

### Delta rosette — 0°, 60°, 120°

```text
εx  = ε0
εy  = (2ε60 + 2ε120 − ε0) / 3
γxy = 2(ε60 − ε120) / √3
```

These formulas come from substituting each gauge angle into the general gauge-transformation equation.

### Principal strains

```text
Cε = (εx + εy) / 2
Aε = (εx − εy) / 2
Rε = √(Aε² + (γxy/2)²)

ε1 = Cε + Rε
ε2 = Cε − Rε

θp1 = ½ atan2(γxy/2, Aε)
θp2 = normalize180(θp1 + 90°)
γmax,in-plane = ε1 − ε2 = 2Rε
```

### Stress from measured strain

First convert microstrain to dimensionless strain and GPa to MPa:

```text
ε = ε[µε] × 10⁻⁶
E[MPa] = 1000 × E[GPa]
G = E / [2(1 + ν)]
```

For isotropic plane stress:

```text
σx = E(εx + νεy) / (1 − ν²)
σy = E(εy + νεx) / (1 − ν²)
τxy = Gγxy
```

Because the material is isotropic, stress and strain principal directions coincide:

```text
σ1 = E(ε1 + νε2) / (1 − ν²)
σ2 = E(ε2 + νε1) / (1 − ν²)
```

## 4. Sign conventions and assumptions

### Signs and angles

- Normal stress is positive in **tension** and negative in compression.
- Positive `τxy` acts in **+y on the +x face** and in **+x on the +y face**.
- Angles are **counterclockwise from +x**.
- `θ` is the angle of the **plane normal n**, not the plane trace.
- `m` is n rotated **90° counterclockwise**.
- Positive `τn` acts in **+m on the +n face**.
- Positive shear is plotted **downward** on Mohr’s circle.
- A physical angle `θ` corresponds to `2θ` on Mohr’s circle.
- Directions are displayed in `[0°, 180°)` because they are 180° periodic.
- If the Mohr radius is zero, no unique principal direction exists, so the direction is reported as undefined.

### Engineering assumptions

- Isotropic, homogeneous, linear-elastic material.
- Small strains and plane stress: `σz = τxz = τyz = 0`.
- `E > 0` and `−1 < ν < 0.5`.
- Ideal gauges aligned exactly at their stated angles and attached to the same material.
- Stress is reported in MPa and strain in microstrain (µε).

## 5. How validation works

The expected values in `lib/validation.ts` are **fixed constants obtained from independent hand calculations**. They are not produced by calling the same engine being tested. Computed values come separately from `lib/engineering.ts`.

A row passes only when the computed value is finite and:

```text
|computed − expected| ≤ 1 × 10⁻⁸
```

The tolerance is absolute in the row’s unit: MPa, µε, or degrees. A scenario passes only when all its rows pass.

| Scenario | Main purpose | Key expected result |
|---|---|---|
| S1 · Uniaxial tension | Stress transformation at `θ=30°` | `σ1=100`, `σ2=0 MPa`; `σn=75`, `σm=25`, `τn=−43.301270 MPa` |
| S2 · Pure shear | Principal directions and shear signs | `σ1=40`, `σ2=−40 MPa`; `θp1=45°`; `τn=0` at `θ=45°` |
| R1 · Rectangular rosette | `0°/45°/90°` reduction | `ε1=1000`, `ε2=0 µε`; `θp1=26.565051°`; `σ1=219.780220 MPa` |
| R2 · Delta rosette | `0°/60°/120°` reduction | `ε1=630.940108`, `ε2=169.059892 µε`; `θp1=15°`; `σ1=149.814962 MPa` |

The automated suite contains **13 tests**: 10 engineering tests and 3 report tests. These cover hand-calculation examples, stress invariants, reconstruction of every gauge reading, principal-stress consistency, invalid material inputs, report signatures, and PDF page count.

## 6. Technology and report generation

- **Next.js App Router and React** provide the website and shared interface state.
- **TypeScript** defines the engineering inputs and results.
- **Responsive SVG components** draw Mohr’s circle, the stress element, and rosette diagrams without a charting dependency.
- **`docx`** generates the editable Word report.
- **`pdfkit`** generates the five-page PDF report.
- **DejaVu Sans fonts** are embedded in the PDF so symbols such as `σ`, `τ`, `ε`, `γ`, `θ`, and `ν` render correctly.
- **Vitest** runs the automated tests.

The diagrams and tables consume the same engineering result; they do not run separate copies of the equations. This keeps the graphics and numerical output consistent.

Report downloads use:

```text
GET /api/validation-report?format=docx
GET /api/validation-report?format=pdf
```

The report templates contain blank student-name and registration fields. No personal details or credentials are required by the website.

## 7. Run the project locally

Requirements: Node.js **20.9 or newer** and npm.

```bash
npm install --include=dev
npm run dev
```

Open `http://localhost:3000`.

```bash
npm test        # run all 13 tests
npm run build   # type-check and create a production build
npm run start   # serve the production build
```

For Vercel deployment, the build command is `npm run build` and the production branch is `main`. No database, environment variables, or API keys are required.

Keep these font files in the repository:

```text
assets/fonts/DejaVuSans.ttf
assets/fonts/DejaVuSans-Bold.ttf
assets/fonts/LICENSE-DejaVu.txt
```

The Next.js configuration explicitly includes them in the report function’s serverless file trace:

```ts
outputFileTracingIncludes: {
  "/api/validation-report": ["./assets/fonts/*.ttf"],
}
```

If the existing project uses `cacheComponents`, the report route intentionally omits the `dynamic` and `runtime` route-segment exports. It reads `request.url`, remains server-rendered on demand, and uses the default Node.js runtime.

## 8. Main source files

```text
app/
  page.tsx                         application entry
  layout.tsx                       metadata and global styles
  globals.css                      responsive layout and diagram styling
  api/validation-report/route.ts   Word/PDF download endpoint
components/
  StressLab.tsx                    header, tabs, and methods dialog
  StressPanel.tsx                  stress inputs and results
  RosettePanel.tsx                 rosette inputs and results
  ValidationPanel.tsx              validation tables and report buttons
  MohrCircle.tsx                   draggable Mohr’s circle
  StressElement.tsx                rotated stress element
  RosetteDiagram.tsx               rosette gauge geometry
lib/
  engineering.ts                   stress and strain calculations
  validation.ts                    fixed hand-calculation references
  report-utils.ts                  shared report content and formatting
  report-docx.ts                   Word generator
  report-pdf.ts                    PDF generator
tests/
  engineering.test.ts              10 engineering tests
  report.test.ts                   3 report tests
assets/
  fonts/                           PDF fonts and license
```

## 9. Points to be ready to explain

- Why `atan2` is used for principal directions.
- Why physical angle `θ` becomes `2θ` on Mohr’s circle.
- Why engineering shear `γxy` is divided by two in the strain-circle radius.
- Why principal stresses can be calculated directly from principal strains for an isotropic material.
- Why a zero Mohr radius means that no unique principal direction exists.
- Why fixed hand-calculation answers provide more independent validation than comparing the engine with another call to itself.
- Why the invariant and gauge-reconstruction tests help detect sign errors and factor-of-two mistakes.

## 10. Privacy before publishing

- Keep student names, registration numbers, private email addresses, tokens, and credentials out of public files and report templates.
- Use a GitHub **private noreply email** in Git configuration.
- Review commit metadata with `git log --format='%an <%ae>'`, not only the visible source files.
- `.env*` files are ignored except an optional `.env.example`.
