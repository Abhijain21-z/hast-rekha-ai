import { generateReportPdf } from "@/lib/report-pdf";
import { buildSampleReading } from "@/lib/sample-reading";

// The sample reading data for Amuk (06/08/2012, 2:00 PM, Delhi)
const sampleReading = buildSampleReading();

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const pdfBytes = await generateReportPdf(sampleReading);
    return new Response(new Blob([Buffer.from(pdfBytes)]), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="amuk-pro-report.pdf"',
      },
    });
  } catch (error) {
    console.error("PDF generation API error:", error);
    return new Response(JSON.stringify({ error: "Failed to generate PDF" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}