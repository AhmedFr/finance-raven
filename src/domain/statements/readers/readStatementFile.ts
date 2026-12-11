import { extractPdfPages, isPdf } from "../pdf";
import type { ColumnMapping, ReadInput, ReadResult } from "../statements.types";
import { isLclPdfPages, readLclPdf } from "./lclPdf";
import { readStatement } from "./readStatement";
import { isTradeRepublicPdfPages, readTradeRepublicPdf } from "./tradeRepublicPdf";

const UNSUPPORTED_PDF_MESSAGE =
  "Format PDF non pris en charge (seuls les relevés LCL et Trade Republic sont reconnus en PDF).";

export async function readStatementFile(input: ReadInput, savedMappings: ColumnMapping[]): Promise<ReadResult> {
  if (!input.mapping && isPdf(input.bytes)) {
    try {
      const pages = await extractPdfPages(input.bytes);
      if (isLclPdfPages(pages)) return readLclPdf(pages);
      if (isTradeRepublicPdfPages(pages)) return readTradeRepublicPdf(pages);
      return { ok: false, reason: "unreadable", message: UNSUPPORTED_PDF_MESSAGE, headers: [], sample: [] };
    } catch {
      return { ok: false, reason: "unreadable", message: "Fichier PDF illisible.", headers: [], sample: [] };
    }
  }
  return readStatement(input, savedMappings);
}
