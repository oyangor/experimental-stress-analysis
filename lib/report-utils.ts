import { rowPassed } from "./validation";
import type { ValidationCase } from "./validation";

export const REPORT_FILE_BASENAME = "EMT5203_Validation_Report";
export const REPORT_TITLE = "DEDAN KIMATHI UNIVERSITY OF TECHNOLOGY";
export const REPORT_SUBTITLE = "BSc Mechatronic Engineering — EMT 5203 Experimental Stress Analysis";

export const REPORT_DETAILS = [
 
  ["Academic year",  "____________________"],
  ["Student name", "____________________"],
  ["Registration number", "____________________"],
] as const;

export const REPORT_CONVENTIONS = [
  "Normal stress is positive in tension; angles are counterclockwise from +x.",
  "θ is the angle of the plane normal; τn is positive on the +n face in the +m direction, with m = n rotated 90° CCW.",
  "Rosette strains are microstrain; γxy is engineering shear strain; E is converted from GPa to MPa.",
  "Isotropic linear elasticity, small strain and plane stress are assumed.",
];

export type ReportTableRow = {
  quantity: string;
  symbol: string;
  expected: string;
  computed: string;
  error: string;
  unit: string;
  result: "PASS" | "FAIL";
  passed: boolean;
};

export function getReportTableRows(validationCase: ValidationCase): ReportTableRow[] {
  return validationCase.rows.map((item) => {
    const passed = rowPassed(item);
    const error = Math.abs(item.computed - item.expected);
    return {
      quantity: item.quantity,
      symbol: item.symbol,
      expected: item.expected.toFixed(9),
      computed: Number.isFinite(item.computed) ? item.computed.toFixed(9) : "Undefined",
      error: Number.isFinite(error) ? error.toExponential(3) : "—",
      unit: item.unit,
      result: passed ? "PASS" : "FAIL",
      passed,
    };
  });
}
