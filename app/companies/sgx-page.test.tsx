jest.mock("./data", () => ({ getCompanies: jest.fn() }));
jest.mock("./sgx-data", () => ({ getSgxCompanies: jest.fn() }));

import { render, screen, within } from "@testing-library/react";
import CompaniesPage from "./page";
import { getCompanies } from "./data";
import { getSgxCompanies } from "./sgx-data";
import { sgxSourceUrl, type SgxCompaniesPage } from "./sgx";

const company = { symbol: "D05", name: "DBS", exchange: "SGX" as const, marketCap: "123.45B", securityType: "Stock" as const, url: "https://www.moomoo.com/stock/D05-SG" };
const payload: SgxCompaniesPage = { page: 1, size: 25, total: 51, companies: [company], source: { provider: "Moomoo", url: sgxSourceUrl, retrievedAt: "2026-12-27T00:00:00Z" } };
beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(getSgxCompanies).mockResolvedValue(payload);
});

test("offers SGX listings alongside the default ACRA directory", async () => {
  jest.mocked(getCompanies).mockResolvedValue({ page: 1, size: 25, total: 0, companies: [] });
  render(await CompaniesPage({ searchParams: Promise.resolve({}) }));
  expect(screen.getByRole("link", { name: "ACRA registrations" })).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("link", { name: "SGX-listed" })).toHaveAttribute("href", "/companies?page=1&size=25&source=sgx");
  expect(getSgxCompanies).not.toHaveBeenCalled();
});

test("renders SGX details, market cap, source and retrieval time without fetching ACRA", async () => {
  render(await CompaniesPage({ searchParams: Promise.resolve({ source: "sgx", entity_name: "ignored" }) }));
  expect(getSgxCompanies).toHaveBeenCalledWith(1, 25);
  expect(getCompanies).not.toHaveBeenCalled();
  expect(screen.getByRole("link", { name: "SGX-listed" })).toHaveAttribute("aria-current", "page");
  const table = screen.getByRole("table", { name: "SGX-listed stocks and REITs, ordered by symbol" });
  for (const text of ["D05", "SGX", "Stock", "123.45B"]) expect(within(table).getByText(text)).toBeInTheDocument();
  expect(within(table).getByRole("link", { name: "DBS ↗" })).toHaveAttribute("href", company.url);
  expect(screen.getByText(/currency is not specified/)).toHaveTextContent("27 Dec 2026");
  expect(document.querySelector("time")).toHaveAttribute("dateTime", payload.source.retrievedAt);
  expect(screen.getByRole("link", { name: "View source on Moomoo ↗" })).toHaveAttribute("href", sgxSourceUrl);
  expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
});

test("preserves the SGX source in pagination, refresh, page size and page jump", async () => {
  jest.mocked(getSgxCompanies).mockResolvedValue({ ...payload, page: 2, size: 10, total: 30 });
  render(await CompaniesPage({ searchParams: Promise.resolve({ source: "sgx", page: "2", size: "10" }) }));
  expect(getSgxCompanies).toHaveBeenCalledWith(2, 10);
  const pagination = screen.getByRole("navigation", { name: "SGX listings pagination" });
  expect(pagination).toHaveTextContent("11–11 of 30 listings");
  expect(within(pagination).getByRole("link", { name: "Next →" })).toHaveAttribute("href", "/companies?page=3&size=10&source=sgx");
  expect(within(pagination).getByRole("link", { name: "← Previous" })).toHaveAttribute("href", "/companies?page=1&size=10&source=sgx");
  expect(screen.getByRole("link", { name: "Refresh ↻" })).toHaveAttribute("href", "/companies?page=2&size=10&source=sgx");
  for (const label of ["Per page", "Go to page"]) {
    expect(new FormData(screen.getByLabelText(label).closest("form")!).get("source")).toBe("sgx");
  }
  expect(new FormData(screen.getByLabelText("Per page").closest("form")!).get("page")).toBe("1");
  expect(screen.getByLabelText("Go to page")).toHaveAttribute("max", "3");
});

test("shows a safe retry state while the new backend is unavailable", async () => {
  jest.mocked(getSgxCompanies).mockRejectedValue(new Error("Private AWS error"));
  render(await CompaniesPage({ searchParams: Promise.resolve({ source: "sgx", page: "3", size: "50" }) }));
  expect(screen.getByRole("status")).toHaveTextContent("SGX company data is temporarily unavailable");
  expect(screen.getByRole("link", { name: "Try again" })).toHaveAttribute("href", "/companies?page=3&size=50&source=sgx");
  expect(screen.queryByRole("table")).not.toBeInTheDocument();
  expect(screen.queryByText(/Private AWS error/)).not.toBeInTheDocument();
});

test("handles out-of-range pages with a first-page link and accurate result count", async () => {
  jest.mocked(getSgxCompanies).mockResolvedValue({ ...payload, page: 99, companies: [] });
  render(await CompaniesPage({ searchParams: Promise.resolve({ source: "sgx", page: "99" }) }));
  expect(screen.getByRole("status")).toHaveTextContent("No listings on this page");
  expect(screen.getByRole("link", { name: "Return to page 1" })).toHaveAttribute("href", "/companies?page=1&size=25&source=sgx");
  expect(screen.getByRole("navigation", { name: "SGX listings pagination" })).toHaveTextContent("0 shown · 51 listings");
  expect(screen.queryByRole("link", { name: "Next →" })).not.toBeInTheDocument();
});

test("renders REITs with missing market cap and normalizes invalid pagination", async () => {
  jest.mocked(getSgxCompanies).mockResolvedValue({ ...payload, total: 1, companies: [{ ...company, securityType: "REIT", marketCap: null }] });
  render(await CompaniesPage({ searchParams: Promise.resolve({ source: "sgx", page: ["2", "3"], size: "101" }) }));
  expect(getSgxCompanies).toHaveBeenCalledWith(1, 25);
  expect(within(screen.getByRole("table")).getByText("REIT")).toBeInTheDocument();
  expect(within(screen.getByRole("table")).getByText("—")).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Next →" })).not.toBeInTheDocument();
});

test("handles an empty SGX directory", async () => {
  jest.mocked(getSgxCompanies).mockResolvedValue({ ...payload, total: 0, companies: [] });
  render(await CompaniesPage({ searchParams: Promise.resolve({ source: "sgx" }) }));
  expect(screen.getByRole("status")).toHaveTextContent("No SGX listings available");
  expect(screen.queryByLabelText("Go to page")).not.toBeInTheDocument();
});
