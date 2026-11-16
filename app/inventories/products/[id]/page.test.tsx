jest.mock("../../data", () => ({ getInventory: jest.fn() }));
jest.mock("next/navigation", () => ({ notFound: jest.fn(() => { throw new Error("NEXT_NOT_FOUND"); }) }));
jest.mock("./ProductPurchase", () => function MockPurchase({ product }: { product: { amount: number; currency: string } }) {
  return <div data-testid="purchase">{product.currency} {product.amount}</div>;
});

import { render, screen, fireEvent } from "@testing-library/react";
import { getInventory } from "../../data";
import { productPreview, formatProductPrice } from "../../product-preview";
import ProductDetailPage from "./page";
import ProductError from "./error";
import ProductNotFound from "./not-found";

const inventory = { id: "507f1f77bcf86cd799439011", name: "Camera", description: "A studio essential", photo: "/camera.jpg", createdDate: "", updatedDate: "" };
beforeEach(() => { jest.clearAllMocks(); localStorage.clear(); });

test("renders the inventory detail with the same price and checkout amount as the collection", async () => {
  jest.mocked(getInventory).mockResolvedValueOnce(inventory);
  render(await ProductDetailPage({ params: Promise.resolve({ id: inventory.id }) }));
  const preview = productPreview(inventory.id);
  expect(getInventory).toHaveBeenCalledWith(inventory.id);
  expect(screen.getByRole("heading", { name: "Camera", level: 1 })).toBeInTheDocument();
  expect(screen.getByText("A studio essential")).toBeInTheDocument();
  expect(screen.getByRole("img", { name: "Camera" })).toHaveAttribute("src", "/camera.jpg");
  expect(screen.getByText(formatProductPrice(preview.price).replace(/\s/g, " "))).toBeInTheDocument();
  expect(screen.getByTestId("purchase")).toHaveTextContent(`rub ${preview.amount}`);
  expect(screen.getByRole("link", { name: "← Collection" })).toHaveAttribute("href", "/inventories");
  fireEvent.click(screen.getByRole("button", { name: "Switch to light mode" }));
  expect(screen.getByRole("main")).toHaveAttribute("data-theme", "light");
});

test("shows a photo fallback and treats a missing product as a 404", async () => {
  jest.mocked(getInventory).mockResolvedValueOnce({ ...inventory, photo: "" });
  render(await ProductDetailPage({ params: Promise.resolve({ id: inventory.id }) }));
  expect(screen.getByText("No photo yet")).toBeInTheDocument();
  jest.mocked(getInventory).mockResolvedValueOnce(null);
  await expect(ProductDetailPage({ params: Promise.resolve({ id: "missing" }) })).rejects.toThrow("NEXT_NOT_FOUND");
});

test("lets database failures reach the recoverable error boundary and offers retry", async () => {
  jest.mocked(getInventory).mockRejectedValueOnce(new Error("private database details"));
  await expect(ProductDetailPage({ params: Promise.resolve({ id: inventory.id }) })).rejects.toThrow();
  const retry = jest.fn();
  render(<ProductError reset={retry} />);
  expect(screen.queryByText("private database details")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(retry).toHaveBeenCalledTimes(1);
});

test("provides a route back to the collection for a missing product", () => {
  render(<ProductNotFound />);
  expect(screen.getByRole("link", { name: "Back to the collection" })).toHaveAttribute("href", "/inventories");
});
