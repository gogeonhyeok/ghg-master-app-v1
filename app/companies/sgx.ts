import { directoryUrl } from "../_lib/singapore-directory";

export const sgxSourceUrl = "https://www.moomoo.com/quote/sg/stock-list/all-sg-stocks";
export type SgxCompany = {
  symbol: string;
  name: string;
  exchange: "SGX";
  marketCap: string | null;
  securityType: "Stock" | "REIT";
  url: string;
};
export type SgxCompaniesPage = {
  companies: SgxCompany[];
  total: number;
  page: number;
  size: number;
  source: { provider: "Moomoo"; url: string; retrievedAt: string };
};

export function sgxCompaniesUrl(page: number, size: number) {
  return directoryUrl("/companies", page, size, "", "", { source: "sgx" });
}
