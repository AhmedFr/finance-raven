export interface PdfTextItem {
  x: number;
  y: number;
  width: number;
  text: string;
}

export interface PdfPage {
  pageNumber: number;
  width: number;
  height: number;
  items: PdfTextItem[];
}
