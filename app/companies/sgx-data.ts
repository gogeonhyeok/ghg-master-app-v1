import "server-only";
import { sgxSourceUrl, type SgxCompaniesPage, type SgxCompany } from "./sgx";

export const sgxCompaniesEndpoint = "https://vffz3e1r44.execute-api.ap-southeast-1.amazonaws.com/moomoo/companies";

function parseCompany(value: unknown): SgxCompany {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid SGX company");
  const row = value as Record<string, unknown>;
  if (typeof row.symbol !== "string" || !/^[A-Z0-9]{1,12}$/.test(row.symbol) ||
      typeof row.name !== "string" || !row.name.trim() || row.exchange !== "SGX" ||
      (row.securityType !== "Stock" && row.securityType !== "REIT") ||
      (row.marketCap !== null && typeof row.marketCap !== "string") ||
      row.url !== `https://www.moomoo.com/stock/${row.symbol}-SG`) {
    throw new Error("Invalid SGX company");
  }
  return { symbol: row.symbol, name: row.name, exchange: row.exchange, marketCap: row.marketCap as string | null,
    securityType: row.securityType, url: row.url as string };
}

export async function getSgxCompanies(page = 1, size = 25): Promise<SgxCompaniesPage> {
  const url = new URL(sgxCompaniesEndpoint);
  url.searchParams.set("page", String(page));
  url.searchParams.set("size", String(size));
  const response = await fetch(url.toString(), {
    headers: { Accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error("SGX company data is unavailable.");
  const payload: unknown = await response.json();
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new Error("Invalid SGX companies response");
  const data = payload as Record<string, unknown>;
  if (data.page !== page || data.size !== size || !Number.isSafeInteger(data.total) || (data.total as number) < 0 ||
      !Array.isArray(data.companies) || data.companies.length > size ||
      data.companies.length > Math.max(0, (data.total as number) - (page - 1) * size)) {
    throw new Error("Invalid SGX companies response");
  }
  const source = data.source as Record<string, unknown> | null;
  if (!source || source.provider !== "Moomoo" || source.url !== sgxSourceUrl ||
      typeof source.retrievedAt !== "string" || !Number.isFinite(Date.parse(source.retrievedAt))) {
    throw new Error("Invalid SGX source");
  }
  const companies = data.companies.map(parseCompany);
  if (new Set(companies.map((company) => company.symbol)).size !== companies.length) throw new Error("Duplicate SGX listings");
  return { page, size, total: data.total as number, companies,
    source: { provider: "Moomoo", url: sgxSourceUrl, retrievedAt: source.retrievedAt } };
}
