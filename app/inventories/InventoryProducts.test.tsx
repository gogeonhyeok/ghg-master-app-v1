import { fireEvent, render, screen, within } from "@testing-library/react";
import InventoryProducts from "./InventoryProducts";
import InventoryTheme, { InventoryThemeToggle } from "./InventoryTheme";
import type { Inventory } from "./types";

const inventories: Inventory[] = [
  { id: "camera", name: "Camera", description: "A studio essential", photo: "/camera.jpg", createdDate: "", updatedDate: "" },
  { id: "coat", name: "Wool coat", description: "Warm winter layers", photo: "", createdDate: "", updatedDate: "" },
];

beforeEach(() => localStorage.clear());

test("filters the shared inventory by name and description and clears an empty search", () => {
  render(<InventoryProducts inventories={inventories} unavailable={false} />);
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  expect(screen.getByRole("img", { name: "Camera" })).toHaveAttribute("src", "/camera.jpg");
  expect(screen.getByRole("link", { name: "View Camera and buy" })).toHaveAttribute("href", "/inventories/products/camera");
  expect(screen.getByText(/Prices, discounts, and ratings are mock examples/)).toBeInTheDocument();
  const search = screen.getByRole("searchbox", { name: "Search products" });
  fireEvent.change(search, { target: { value: " WINTER " } });
  expect(screen.getAllByRole("listitem")).toHaveLength(1);
  expect(screen.getByRole("heading", { name: "Wool coat" })).toBeInTheDocument();
  fireEvent.change(search, { target: { value: "camera" } });
  expect(screen.getByRole("heading", { name: "Camera" })).toBeInTheDocument();
  fireEvent.change(search, { target: { value: "no matches" } });
  expect(screen.queryByRole("list")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
  expect(search).toHaveValue("");
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
});

test("sorts sample prices and keeps each item's price stable after inventory reordering", () => {
  const { rerender } = render(<InventoryProducts inventories={inventories} unavailable={false} />);
  const prices = () => screen.getAllByRole("listitem").map((card) => Number(card.querySelector("strong")!.textContent!.replace(/[^\d]/g, "")));
  const priceFor = (name: string) => screen.getByRole("heading", { name }).closest("li")!.querySelector("strong")!.textContent;
  const cameraPrice = priceFor("Camera");
  const sort = screen.getByRole("combobox", { name: "Sort by" });
  fireEvent.change(sort, { target: { value: "price-low" } });
  expect(prices()).toEqual([...prices()].sort((a, b) => a - b));
  fireEvent.change(sort, { target: { value: "price-high" } });
  expect(prices()).toEqual([...prices()].sort((a, b) => b - a));
  rerender(<InventoryProducts inventories={[...inventories].reverse()} unavailable={false} />);
  expect(priceFor("Camera")).toBe(cameraPrice);
  fireEvent.change(sort, { target: { value: "featured" } });
  expect(within(screen.getAllByRole("listitem")[0]).getByRole("heading")).toHaveTextContent("Wool coat");
});

test("shows honest empty and unavailable states without fabricating products", () => {
  const { rerender } = render(<InventoryProducts inventories={[]} unavailable={false} />);
  expect(screen.getByText("Add your first inventory below to see it in the collection.")).toBeInTheDocument();
  expect(screen.getByRole("searchbox")).toBeDisabled();
  expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
  rerender(<InventoryProducts inventories={[]} unavailable />);
  expect(screen.getByText(/inventory connection is restored/)).toBeInTheDocument();
  expect(screen.getByRole("combobox")).toBeDisabled();
});

test("restores and persists the inventory theme around the storefront", () => {
  localStorage.setItem("inventories-theme", "light");
  render(<InventoryTheme><InventoryThemeToggle /><InventoryProducts inventories={inventories} unavailable={false} /></InventoryTheme>);
  expect(screen.getByRole("main")).toHaveAttribute("data-theme", "light");
  fireEvent.click(screen.getByRole("button", { name: "Switch to dark mode" }));
  expect(screen.getByRole("main")).toHaveAttribute("data-theme", "dark");
  expect(localStorage.getItem("inventories-theme")).toBe("dark");
  fireEvent.click(screen.getByRole("button", { name: "Switch to light mode" }));
  expect(screen.getByRole("main")).toHaveAttribute("data-theme", "light");
});
