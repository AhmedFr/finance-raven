import type { PdfPage, PdfTextItem } from "./pdf.types";

let workerReady = false;

async function loadPdfJs() {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  if (!workerReady && typeof window !== "undefined" && typeof Worker !== "undefined") {
    const workerModule = await import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url");
    pdfjs.GlobalWorkerOptions.workerSrc = workerModule.default;
    workerReady = true;
  }
  return pdfjs;
}

function toTextItem(raw: unknown): PdfTextItem | null {
  if (!raw || typeof raw !== "object" || !("str" in raw)) return null;
  const candidate = raw as { str?: unknown; transform?: unknown; width?: unknown };
  if (typeof candidate.str !== "string" || candidate.str.trim() === "") return null;
  const transform = Array.isArray(candidate.transform) ? candidate.transform : [];
  const x = typeof transform[4] === "number" ? transform[4] : 0;
  const y = typeof transform[5] === "number" ? transform[5] : 0;
  const width = typeof candidate.width === "number" ? candidate.width : 0;
  return { x, y, width, text: candidate.str };
}

export async function extractPdfPages(bytes: Uint8Array): Promise<PdfPage[]> {
  const pdfjs = await loadPdfJs();
  const task = pdfjs.getDocument({
    data: bytes.slice(),
    useSystemFonts: true,
    disableFontFace: true,
    verbosity: 0,
  });
  const doc = await task.promise;
  try {
    const pages: PdfPage[] = [];
    for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
      const page = await doc.getPage(pageNumber);
      const viewport = page.getViewport({ scale: 1 });
      const content = await page.getTextContent();
      const items: PdfTextItem[] = [];
      for (const raw of content.items) {
        const item = toTextItem(raw);
        if (item) items.push(item);
      }
      pages.push({ pageNumber, width: viewport.width, height: viewport.height, items });
    }
    return pages;
  } finally {
    await task.destroy();
  }
}
