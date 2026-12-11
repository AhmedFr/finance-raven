import type { PdfTextItem } from "../pdf.types";

function pdfEscape(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function pageStream(items: PdfTextItem[], fontSize: number): string {
  const ops = items.map((item) => `BT /F1 ${fontSize} Tf ${item.x.toFixed(1)} ${item.y.toFixed(1)} Td (${pdfEscape(item.text)}) Tj ET`);
  return ops.join("\n");
}

export function buildMinimalPdf(pages: PdfTextItem[][], fontSize = 10): Uint8Array {
  const objects: string[] = [];
  const pageIds: number[] = [];
  const fontId = 3;

  objects.push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  objects.push("");
  objects.push(`${fontId} 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n`);

  for (const items of pages) {
    const contentId = objects.length + 1;
    const pageId = contentId + 1;
    const stream = pageStream(items, fontSize);
    const streamBytes = new TextEncoder().encode(stream).length;
    objects.push(`${contentId} 0 obj\n<< /Length ${streamBytes} >>\nstream\n${stream}\nendstream\nendobj\n`);
    objects.push(
      `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 864] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`,
    );
    pageIds.push(pageId);
  }

  objects[1] = `2 0 obj\n<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>\nendobj\n`;

  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let cursor = 0;

  const push = (str: string) => {
    const encoded = encoder.encode(str);
    chunks.push(encoded);
    cursor += encoded.length;
  };

  push("%PDF-1.4\n");
  for (const obj of objects) {
    offsets.push(cursor);
    push(obj);
  }

  const xrefOffset = cursor;
  push(`xref\n0 ${offsets.length}\n`);
  push("0000000000 65535 f \n");
  for (let i = 1; i < offsets.length; i += 1) {
    push(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  }
  push(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

  const out = new Uint8Array(cursor);
  let pos = 0;
  for (const chunk of chunks) {
    out.set(chunk, pos);
    pos += chunk.length;
  }
  return out;
}
