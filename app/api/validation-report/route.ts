import { generateDocxReport } from "../../../lib/report-docx";
import { generatePdfReport } from "../../../lib/report-pdf";
import { REPORT_FILE_BASENAME } from "../../../lib/report-utils";

const DOCX_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

function fileResponse(data: Buffer, format: "docx" | "pdf") {
  const contentType = format === "docx" ? DOCX_TYPE : "application/pdf";
  return new Response(new Uint8Array(data), {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${REPORT_FILE_BASENAME}.${format}"`,
      "Content-Length": String(data.byteLength),
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function GET(request: Request) {
  const format = new URL(request.url).searchParams.get("format")?.toLowerCase();

  try {
    if (format === "docx") return fileResponse(await generateDocxReport(), "docx");
    if (format === "pdf") return fileResponse(await generatePdfReport(), "pdf");

    return Response.json(
      { error: "Unsupported report format. Use ?format=docx or ?format=pdf." },
      { status: 400 },
    );
  } catch (error) {
    console.error("Validation report generation failed:", error);
    return Response.json(
      { error: "The validation report could not be generated. Please try again." },
      { status: 500 },
    );
  }
}
