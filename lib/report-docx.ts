import {
  AlignmentType,
  Document,
  HeadingLevel,
  PageBreak,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import { getValidationCases, validationCasePassed } from "./validation";
import type { ValidationCase } from "./validation";
import {
  REPORT_CONVENTIONS,
  REPORT_DETAILS,
  REPORT_SUBTITLE,
  REPORT_TITLE,
  getReportTableRows,
} from "./report-utils";

const BLUE = "1D4ED8";
const INK = "172033";
const MUTED = "64748B";
const GREEN = "15803D";
const RED = "B91C1C";

function paragraph(text: string, options: { bold?: boolean; size?: number; color?: string; align?: (typeof AlignmentType)[keyof typeof AlignmentType] } = {}) {
  return new Paragraph({
    alignment: options.align,
    spacing: { after: 100 },
    children: [new TextRun({ text, bold: options.bold, size: options.size ?? 20, color: options.color ?? INK })],
  });
}

function detailParagraph(label: string, value: string) {
  return new Paragraph({
    spacing: { after: 70 },
    children: [
      new TextRun({ text: `${label}: `, bold: true, size: 20, color: INK }),
      new TextRun({ text: value, size: 20, color: INK }),
    ],
  });
}

function tableCell(text: string, width: number, options: { header?: boolean; color?: string; bold?: boolean; align?: (typeof AlignmentType)[keyof typeof AlignmentType] } = {}) {
  return new TableCell({
    width: { size: width, type: WidthType.PERCENTAGE },
    shading: options.header ? { fill: "DCE6F1" } : undefined,
    margins: { top: 80, bottom: 80, left: 80, right: 80 },
    children: [new Paragraph({
      alignment: options.align,
      spacing: { after: 0 },
      children: [new TextRun({
        text,
        bold: options.header || options.bold,
        size: 16,
        color: options.color ?? (options.header ? BLUE : INK),
      })],
    })],
  });
}

function caseTable(validationCase: ValidationCase) {
  const headers = ["Quantity", "Symbol", "Expected", "Computed", "Abs. error", "Unit", "Result"];
  const widths = [27, 8, 15, 15, 14, 8, 13];
  const rows = getReportTableRows(validationCase);

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        tableHeader: true,
        children: headers.map((header, index) => tableCell(header, widths[index], {
          header: true,
          align: index >= 2 && index <= 4 ? AlignmentType.RIGHT : AlignmentType.LEFT,
        })),
      }),
      ...rows.map((item) => new TableRow({
        children: [
          tableCell(item.quantity, widths[0]),
          tableCell(item.symbol, widths[1], { bold: true, color: BLUE }),
          tableCell(item.expected, widths[2], { align: AlignmentType.RIGHT }),
          tableCell(item.computed, widths[3], { align: AlignmentType.RIGHT }),
          tableCell(item.error, widths[4], { align: AlignmentType.RIGHT }),
          tableCell(item.unit, widths[5]),
          tableCell(item.result, widths[6], { bold: true, color: item.passed ? GREEN : RED }),
        ],
      })),
    ],
  });
}

export async function generateDocxReport(cases: ValidationCase[] = getValidationCases()): Promise<Buffer> {
  const children: (Paragraph | Table)[] = [
    paragraph(REPORT_TITLE, { bold: true, size: 32, color: BLUE, align: AlignmentType.CENTER }),
    paragraph(REPORT_SUBTITLE, { bold: true, size: 23, align: AlignmentType.CENTER }),
    paragraph("Validation Report", { size: 22, color: MUTED, align: AlignmentType.CENTER }),
    paragraph("", { size: 10 }),
    ...REPORT_DETAILS.map(([label, value]) => detailParagraph(label, value)),
    paragraph("Conventions and assumptions", { bold: true, size: 25, color: BLUE }),
    ...REPORT_CONVENTIONS.map((item) => new Paragraph({
      bullet: { level: 0 },
      spacing: { after: 90 },
      children: [new TextRun({ text: item, size: 20, color: INK })],
    })),
    paragraph("Validation method", { bold: true, size: 25, color: BLUE }),
    paragraph("Expected values are fixed constants derived from the independent hand calculations below. Computed values are generated separately by the application's engineering module. A scenario passes only when every quantity is within its stated absolute tolerance of 1 × 10⁻⁸ in the reported unit."),
  ];

  cases.forEach((validationCase, caseIndex) => {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(paragraph(validationCase.category.toUpperCase(), { bold: true, size: 17, color: MUTED }));
    children.push(new Paragraph({
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 100 },
      children: [new TextRun({ text: validationCase.title, bold: true, size: 27, color: BLUE })],
    }));
    children.push(paragraph(validationCase.subtitle, { size: 20, color: MUTED }));
    children.push(paragraph("Inputs", { bold: true, size: 23, color: BLUE }));
    validationCase.inputs.forEach((input) => {
      children.push(new Paragraph({
        bullet: { level: 0 },
        spacing: { after: 60 },
        children: [new TextRun({ text: input, size: 20, color: INK })],
      }));
    });
    children.push(paragraph("Independent hand calculation", { bold: true, size: 23, color: BLUE }));
    validationCase.handCalculations.forEach((step, index) => {
      children.push(paragraph(`${index + 1}. ${step}`, { size: 20 }));
    });
    children.push(paragraph("Expected and computed results", { bold: true, size: 23, color: BLUE }));
    children.push(caseTable(validationCase));
    const passed = validationCasePassed(validationCase);
    children.push(paragraph(`Scenario result: ${passed ? "PASS" : "FAIL"}`, {
      bold: true,
      size: 23,
      color: passed ? GREEN : RED,
    }));
    if (caseIndex < cases.length - 1) children.push(paragraph("", { size: 10 }));
  });

  const document = new Document({
    creator: "StressLab — EMT 5203",
    title: "EMT 5203 Validation Report",
    description: "Independent hand calculations and computed validation results for 2D stress and strain rosette analysis.",
    styles: {
      default: {
        document: {
          run: { font: "Arial", size: 20, color: INK },
          paragraph: { spacing: { after: 100, line: 276 } },
        },
      },
    },
    sections: [{
      properties: {
        page: {
          margin: { top: 650, right: 600, bottom: 650, left: 600 },
        },
      },
      children,
    }],
  });

  return Packer.toBuffer(document);
}
