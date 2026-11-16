jest.mock("./data", () => ({ getInventories: jest.fn() }));
jest.mock("./InventoryForm", () => function MockInventoryForm() {
  return <div data-testid="inventory-form">Inventory form</div>;
});

import { render, screen, within } from "@testing-library/react";
import { getInventories } from "./data";
import InventoriesPage from "./page";

beforeEach(() => jest.clearAllMocks());

test("renders the empty collection state", async () => {
  jest.mocked(getInventories).mockResolvedValue([]);
  render(await InventoriesPage());
  expect(screen.getByRole("heading", { name: "Inventories", level: 1 })).toBeInTheDocument();
  expect(screen.getByText("No inventory records yet.")).toBeInTheDocument();
  expect(screen.getByTestId("inventory-form")).toBeInTheDocument();
});

test("renders inventory data and timestamps", async () => {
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
});

test("shows a safe unavailable state when loading fails", async () => {
  jest.spyOn(console, "warn").mockImplementation(() => {});
  jest.mocked(getInventories).mockRejectedValue(new Error("private database details"));
  render(await InventoriesPage());
  expect(screen.getByRole("status")).toHaveTextContent("Inventories are temporarily unavailable.");
  expect(screen.queryByText("private database details")).not.toBeInTheDocument();
});
