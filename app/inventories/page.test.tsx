jest.mock("./data", () => ({ getInventories: jest.fn() }));
jest.mock("../korea/products/actions", () => ({ getKoreanProducts: jest.fn() }));
jest.mock("./InventoryForm", () => function MockInventoryForm() {
  return <div data-testid="inventory-form">Inventory form</div>;
});

import { render, screen, within } from "@testing-library/react";
import { getInventories } from "./data";
import { getKoreanProducts } from "../korea/products/actions";
import InventoriesPage from "./page";

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(getKoreanProducts).mockResolvedValue({ ok: true, products: [] });
});

test("renders the empty collection state", async () => {
  jest.mocked(getInventories).mockResolvedValue([]);
  render(await InventoriesPage());
  expect(screen.getByRole("heading", { name: "Inventories", level: 1 })).toBeInTheDocument();
  expect(screen.getByText("No inventory records yet.")).toBeInTheDocument();
  expect(screen.getByTestId("inventory-form")).toBeInTheDocument();
});

test("renders inventory data and timestamps", async () => {
  jest.mocked(getKoreanProducts).mockResolvedValue({ ok: true, products: [{
    id: "korea-one", productName: "맛고구마", productNameEN: "Sweet Potato",
    manufacturer: "CJ제일제당", manufacturerEN: "CJ CheilJedang",
    description: "고구마 간식", descriptionEN: "A sweet potato snack",
    releaseDate: "2026-11-27", priceKRW: 2500, sourceUrl: "https://www.cj.co.kr/article/1",
  }] });
  jest.mocked(getInventories).mockResolvedValue([{
    id: "one",
    name: "Camera",
    description: "Studio kit",
    createdDate: "2026-10-04T01:00:00.000Z",
    updatedDate: "2026-10-04T02:00:00.000Z",
    photo: "https://vffz3e1r44.execute-api.ap-southeast-1.amazonaws.com/photos/507f1f77bcf86cd799439011",
  }]);
  render(await InventoriesPage());
  const records = within(screen.getByRole("region", { name: "Inventory records" }));
  const products = within(screen.getByRole("region", { name: "Cold outside. Good finds inside." }));
  expect(records.getByRole("heading", { name: "Camera" })).toBeInTheDocument();
  expect(records.getByText("Studio kit")).toBeInTheDocument();
  expect(products.getByRole("heading", { name: "Camera" })).toBeInTheDocument();
  expect(products.getByRole("img", { name: "Camera" })).toHaveAttribute("src", "https://vffz3e1r44.execute-api.ap-southeast-1.amazonaws.com/photos/507f1f77bcf86cd799439011");
  expect(screen.getByText("1 item")).toBeInTheDocument();
  expect(screen.getByRole("img", { name: "Photo of Camera" })).toHaveAttribute(
    "src", "https://vffz3e1r44.execute-api.ap-southeast-1.amazonaws.com/photos/507f1f77bcf86cd799439011",
  );
  expect(screen.getAllByRole("time")[0]).toHaveAttribute("dateTime", "2026-10-04T01:00:00.000Z");
  const koreanProducts = within(screen.getByRole("region", { name: "Korean products" }));
  expect(koreanProducts.getByText("맛고구마")).toBeInTheDocument();
  expect(koreanProducts.getByText("Sweet Potato")).toBeInTheDocument();
  expect(koreanProducts.getByText("CJ제일제당")).toBeInTheDocument();
  expect(koreanProducts.getByText("A sweet potato snack")).toBeInTheDocument();
  expect(koreanProducts.getByRole("link", { name: "Refresh" })).toHaveAttribute("href", "/inventories#korean-products");
});

test("shows a safe unavailable state when loading fails", async () => {
  jest.spyOn(console, "warn").mockImplementation(() => {});
  jest.mocked(getInventories).mockRejectedValue(new Error("private database details"));
  render(await InventoriesPage());
  expect(within(screen.getByRole("region", { name: "Inventory records" })).getByRole("status"))
    .toHaveTextContent("Inventories are temporarily unavailable.");
  expect(within(screen.getByRole("region", { name: "Korean products" })).getByRole("status"))
    .toHaveTextContent("No products yet.");
  expect(screen.queryByText("private database details")).not.toBeInTheDocument();
});

test("keeps inventory records and the form available when Korean products cannot be loaded", async () => {
  jest.mocked(getInventories).mockResolvedValue([]);
  jest.mocked(getKoreanProducts).mockResolvedValue({ ok: false, message: "Korean products are temporarily unavailable. Please try again." });
  render(await InventoriesPage());
  expect(screen.getByText("No inventory records yet.")).toBeInTheDocument();
  expect(screen.getByTestId("inventory-form")).toBeInTheDocument();
  const products = within(screen.getByRole("region", { name: "Korean products" }));
  expect(products.getByRole("status")).toHaveTextContent("Korean products are temporarily unavailable.");
  expect(products.getByRole("link", { name: "Try again" })).toHaveAttribute("href", "/inventories#korean-products");
});
