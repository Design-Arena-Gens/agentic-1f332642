let JsPDF: typeof import("jspdf") | null = null;

async function ensurePdf() {
  if (!JsPDF) {
    JsPDF = await import("jspdf");
  }
  return JsPDF;
}

export async function exportPromptToPDF(title: string, content: string) {
  const lib = await ensurePdf();
  const doc = new lib.jsPDF({ unit: "pt", format: "a4" });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text(title, 40, 60);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);

  const lines = doc.splitTextToSize(content, 515);
  doc.text(lines, 40, 100, { lineHeightFactor: 1.5 });
  doc.save(`${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pdf`);
}
