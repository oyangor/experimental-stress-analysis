import { readFile } from "node:fs/promises";
import path from "node:path";
import PDFDocument from "pdfkit";
import { getValidationCases, validationCasePassed } from "./validation";
import type { ValidationCase } from "./validation";
import {
  REPORT_CONVENTIONS,
  REPORT_DETAILS,
  REPORT_SUBTITLE,
  REPORT_TITLE,
  getReportTableRows,
} from "./report-utils";

const BLUE = "#1D4ED8";
const INK = "#172033";
const MUTED = "#64748B";
const GREEN = "#15803D";
const RED = "#B91C1C";
const GRID = "#CBD5E1";

export async function generatePdfReport(cases: ValidationCase[] = getValidationCases()): Promise<Buffer> {
  const [regularFont, boldFont] = await Promise.all([
    readFile(path.join(process.cwd(), "assets", "fonts", "DejaVuSans.ttf")),
    readFile(path.join(process.cwd(), "assets", "fonts", "DejaVuSans-Bold.ttf")),
  ]);

  const doc = new PDFDocument({
    size: "A4",
    margins: { top: 42, bottom: 52, left: 42, right: 42 },
    bufferPages: true,
    info: {
      Title: "EMT 5203 Validation Report",
      Author: "StressLab — EMT 5203",
      Subject: "Independent hand calculations and computed validation results for 2D stress and strain rosette analysis.",
    },
  });
  doc.registerFont("Regular", regularFont);
  doc.registerFont("Bold", boldFont);

  const chunks: Buffer[] = [];
  doc.on("data", (chunk: Buffer) => chunks.push(chunk));
  const finished = new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  const contentWidth = () => doc.page.width - doc.page.margins.left - doc.page.margins.right;
  const contentBottom = () => doc.page.height - doc.page.margins.bottom;
  const ensureSpace = (height: number) => {
    if (doc.y + height > contentBottom()) doc.addPage();
  };

  const paragraph = (
    text: string,
    options: { font?: "Regular" | "Bold"; size?: number; color?: string; align?: "left" | "center" | "right"; gap?: number } = {},
  ) => {
    const size = options.size ?? 9;
    const align = options.align ?? "left";
    doc.font(options.font ?? "Regular").fontSize(size).fillColor(options.color ?? INK);
    const height = doc.heightOfString(text, { width: contentWidth(), align, lineGap: 2 });
    ensureSpace(height + (options.gap ?? 7));
    doc.text(text, { width: contentWidth(), align, lineGap: 2 });
    doc.x = doc.page.margins.left;
    doc.y += options.gap ?? 7;
  };

  const heading = (text: string, size = 12) => {
    ensureSpace(size * 2.5);
    doc.x = doc.page.margins.left;
    paragraph(text, { font: "Bold", size, color: BLUE, gap: 7 });
  };

  // Report cover and conventions.
  paragraph(REPORT_TITLE, { font: "Bold", size: 16, color: BLUE, align: "center", gap: 5 });
  paragraph(REPORT_SUBTITLE, { font: "Bold", size: 11, align: "center", gap: 4 });
  paragraph("  Validation Report", { size: 10, color: MUTED, align: "center", gap: 16 });
  REPORT_DETAILS.forEach(([label, value]) => paragraph(`${label}: ${value}`, { size: 9, gap: 3 }));
  doc.y += 8;
  heading("Conventions and assumptions", 12);
  REPORT_CONVENTIONS.forEach((item) => paragraph(`• ${item}`, { size: 8.5, gap: 4 }));
  doc.y += 5;
  heading("Validation method", 12);
  paragraph(
    "Expected values are fixed constants derived from the independent hand calculations below. Computed values are generated separately by the application's engineering module. A scenario passes only when every quantity is within its stated absolute tolerance of 1 × 10⁻⁸ in the reported unit.",
    { size: 8.5, gap: 4 },
  );

  cases.forEach((validationCase) => {
    doc.addPage();
    doc.x = doc.page.margins.left;
    doc.y = doc.page.margins.top;
    paragraph(validationCase.category.toUpperCase(), { font: "Bold", size: 7.5, color: MUTED, gap: 4 });
    paragraph(validationCase.title, { font: "Bold", size: 14, color: BLUE, gap: 4 });
    paragraph(validationCase.subtitle, { size: 8.5, color: MUTED, gap: 10 });

    heading("Inputs", 10.5);
    validationCase.inputs.forEach((input) => paragraph(`• ${input}`, { size: 8.5, gap: 2 }));
    doc.y += 5;
    heading("Independent hand calculation", 10.5);
    validationCase.handCalculations.forEach((step, index) => {
      paragraph(`${index + 1}. ${step}`, { size: 8.2, gap: 5 });
    });
    doc.y += 4;
    heading("Expected and computed results", 10.5);

    const columns = [142, 38, 74, 74, 70, 38, contentWidth() - 436];
    const headers = ["Quantity", "Symbol", "Expected", "Computed", "Abs. error", "Unit", "Result"];
    doc.lineWidth(0.45);

    const drawRow = (
      cells: string[],
      options: { header?: boolean; alternate?: boolean; height: number; resultColor?: string },
    ) => {
      const startX = doc.page.margins.left;
      const startY = doc.y;
      let x = startX;
      cells.forEach((cell, index) => {
        const width = columns[index];
        const fill = options.header ? "#DCE6F1" : options.alternate ? "#F8FAFC" : "#FFFFFF";
        doc.rect(x, startY, width, options.height).fillAndStroke(fill, GRID);
        const align = index >= 2 && index <= 4 ? "right" : index === 0 ? "left" : "center";
        const color = index === 6 && options.resultColor
          ? options.resultColor
          : options.header
            ? BLUE
            : index === 1
              ? BLUE
              : INK;
        doc.font(options.header || index === 1 || index === 6 ? "Bold" : "Regular")
          .fontSize(options.header ? 6.8 : 6.6)
          .fillColor(color)
          .text(cell, x + 4, startY + 5, {
            width: width - 8,
            height: options.height - 9,
            align,
            ellipsis: true,
            lineBreak: index === 0,
          });
        x += width;
      });
      doc.x = startX;
      doc.y = startY + options.height;
    };

    const drawHeader = () => drawRow(headers, { header: true, height: 25 });
    const ensureTableSpace = (height: number) => {
      if (doc.y + height > contentBottom()) {
        doc.addPage();
        doc.x = doc.page.margins.left;
        doc.y = doc.page.margins.top;
        drawHeader();
      }
    };

    if (doc.y + 50 > contentBottom()) doc.addPage();
    doc.x = doc.page.margins.left;
    drawHeader();

    getReportTableRows(validationCase).forEach((item, index) => {
      doc.font("Regular").fontSize(6.6);
      const quantityHeight = doc.heightOfString(item.quantity, { width: columns[0] - 8 });
      const rowHeight = Math.max(25, quantityHeight + 11);
      ensureTableSpace(rowHeight);
      drawRow(
        [item.quantity, item.symbol, item.expected, item.computed, item.error, item.unit, item.result],
        {
          alternate: index % 2 === 1,
          height: rowHeight,
          resultColor: item.passed ? GREEN : RED,
        },
      );
    });

    const passed = validationCasePassed(validationCase);
    doc.y += 9;
    paragraph(`Scenario result: ${passed ? "PASS" : "FAIL"}`, {
      font: "Bold",
      size: 10,
      color: passed ? GREEN : RED,
      gap: 4,
    });
  });

  // Footers are added after all pages exist.
  const range = doc.bufferedPageRange();
  for (let index = range.start; index < range.start + range.count; index += 1) {
    doc.switchToPage(index);
    const footerY = doc.page.height - 28;
    const bottomMargin = doc.page.margins.bottom;
    // Footer text sits below the normal content area. Temporarily removing the
    // bottom margin prevents PDFKit from creating an extra page for each footer.
    doc.page.margins.bottom = 0;
    doc.font("Regular").fontSize(7).fillColor(MUTED);
    doc.text("StressLab · EMT 5203", doc.page.margins.left, footerY, { lineBreak: false });
    doc.text(
      `Page ${index + 1} of ${range.count}`,
      doc.page.width - doc.page.margins.right - 100,
      footerY,
      { width: 100, align: "right", lineBreak: false },
    );
    doc.page.margins.bottom = bottomMargin;
  }

  doc.end();
  return finished;
}
