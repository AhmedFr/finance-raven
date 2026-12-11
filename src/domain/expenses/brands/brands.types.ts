export interface BrandSpec {
  id: string;
  name: string;
  keywords: string[];
  bg: string;
  fg: string;
  path?: string;
  short: string;
}

export interface BrandIdentity {
  id: string;
  name: string;
  bg: string;
  fg: string;
  path: string | null;
  short: string;
  matched: boolean;
}
