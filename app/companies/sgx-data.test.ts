/** @jest-environment node */
jest.mock("server-only", () => ({}));

import { getSgxCompanies, sgxCompaniesEndpoint } from "./sgx-data";
import { sgxSourceUrl } from "./sgx";

const company = { symbol: "D05", name: "DBS", exchange: "SGX", marketCap: "123.45B", securityType: "Stock", url: "https://www.moomoo.com/stock/D05-SG" };
const payload = { page: 1, size: 25, total: 1, companies: [company], source: { provider: "Moomoo", url: sgxSourceUrl, retrievedAt: "2026-12-27T00:00:00Z" } };
const fetchMock = jest.fn();
const originalFetch = global.fetch;
beforeEach(() => { global.fetch = fetchMock; fetchMock.mockReset(); });
afterAll(() => { global.fetch = originalFetch; });
function respond(body: unknown, ok = true) { fetchMock.mockResolvedValue({ ok, json: async () => body }); }

test("fetches the SGX Lambda endpoint server-side with pagination and no cache", async () => {
  respond(payload);
  await expect(getSgxCompanies()).resolves.toEqual(payload);
  expect(fetchMock).toHaveBeenCalledWith(`${sgxCompaniesEndpoint}?page=1&size=25`, expect.objectContaining({
    cache: "no-store", headers: { Accept: "application/json" }, signal: expect.any(AbortSignal),
  }));
  const nextPage = { ...payload, page: 2, size: 10, total: 11, companies: [{ ...company, marketCap: null, securityType: "REIT" }] };
  respond(nextPage);
  await expect(getSgxCompanies(2, 10)).resolves.toEqual(nextPage);
  expect(fetchMock.mock.calls[1][0]).toBe(`${sgxCompaniesEndpoint}?page=2&size=10`);
});

test("accepts empty pages beyond the last listing", async () => {
  const body = { ...payload, page: 99, companies: [] };
  respond(body);
  await expect(getSgxCompanies(99)).resolves.toEqual(body);
});

test("rejects upstream HTTP, JSON and network errors", async () => {
  respond({ error: "Private backend message" }, false);
  await expect(getSgxCompanies()).rejects.toThrow("SGX company data is unavailable.");
  fetchMock.mockResolvedValue({ ok: true, json: async () => { throw new SyntaxError("Bad JSON"); } });
  await expect(getSgxCompanies()).rejects.toThrow();
  fetchMock.mockRejectedValue(new Error("Network failure"));
  await expect(getSgxCompanies()).rejects.toThrow("Network failure");
});

test.each([
  null, [], { ...payload, page: 2 }, { ...payload, size: 100 }, { ...payload, total: -1 },
  { ...payload, total: "1" }, { ...payload, total: 0 }, { ...payload, companies: null },
  { ...payload, total: 2, companies: [company, company] },
  { ...payload, companies: [{ ...company, marketCap: 123 }] },
  { ...payload, companies: [{ ...company, marketCap: undefined }] },
  { ...payload, companies: [{ ...company, symbol: "" }] },
  { ...payload, companies: [{ ...company, name: " " }] },
  { ...payload, companies: [{ ...company, securityType: "ETF" }] },
  { ...payload, companies: [{ ...company, exchange: "NYSE" }] },
  { ...payload, companies: [{ ...company, url: "javascript:alert(1)" }] },
  { ...payload, source: null }, { ...payload, source: { ...payload.source, url: "https://example.com" } },
  { ...payload, source: { ...payload.source, retrievedAt: "invalid" } },
])("rejects malformed SGX data %j", async (body) => {
  respond(body);
  await expect(getSgxCompanies()).rejects.toThrow();
});
