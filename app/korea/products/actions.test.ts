/** @jest-environment node */
jest.mock("server-only", () => ({}));
jest.mock("../../../lib/mongodb", () => ({ getMongoClient: jest.fn() }));

import { ObjectId } from "mongodb";
import { getMongoClient } from "../../../lib/mongodb";
import { getKoreanProducts } from "./actions";

const cursor = {
  sort: jest.fn().mockReturnThis(), limit: jest.fn().mockReturnThis(),
  maxTimeMS: jest.fn().mockReturnThis(), toArray: jest.fn(),
};
const find = jest.fn((_query: object, _options: { projection: Record<string, number> }) => cursor);
const collection = jest.fn(() => ({ find }));
const db = jest.fn(() => ({ collection }));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(getMongoClient).mockResolvedValue({ db } as never);
});

test("reads the API database directly and returns only serializable public product fields", async () => {
  const id = new ObjectId();
  cursor.toArray.mockResolvedValue([{
    _id: id, productName: "맛고구마", productNameEN: "Sweet Potato",
    manufacturer: "CJ제일제당", manufacturerEN: "CJ CheilJedang",
    description: "달콤한 고구마 간식", descriptionEN: "A sweet potato snack",
    releaseDate: "2026-11-27", priceKRW: 2500, sourceUrl: "https://www.cj.co.kr/news/1",
    privateNotes: "not public", evidence: { internal: true },
  }]);
  const result = await getKoreanProducts();
  expect(result).toEqual({ ok: true, products: [{
    id: id.toHexString(), productName: "맛고구마", productNameEN: "Sweet Potato",
    manufacturer: "CJ제일제당", manufacturerEN: "CJ CheilJedang",
    description: "달콤한 고구마 간식", descriptionEN: "A sweet potato snack",
    releaseDate: "2026-11-27", priceKRW: 2500, sourceUrl: "https://www.cj.co.kr/news/1",
  }] });
  expect(JSON.parse(JSON.stringify(result))).toEqual(result);
  expect(db).toHaveBeenCalledWith("ghg-master-api-v1");
  expect(collection).toHaveBeenCalledWith("koreanProducts");
  expect(cursor.sort).toHaveBeenCalledWith({ crawledAt: -1, _id: -1 });
  expect(cursor.limit).toHaveBeenCalledWith(100);
  const projection = find.mock.calls[0][1].projection;
  expect(projection).not.toHaveProperty("privateNotes");
  expect(projection).not.toHaveProperty("evidence");
});

test("keeps unknown values null and prevents unsafe source links or invalid dates", async () => {
  cursor.toArray.mockResolvedValue([
    { _id: "crawler-hash", productName: "   ", productNameEN: "Snack", releaseDate: "2026-02-30",
      priceKRW: -1, sourceUrl: "javascript:alert(1)", description: { invalid: true } },
    { _id: "date-record", releaseDate: new Date("2026-11-27T00:00:00Z"), priceKRW: 0,
      sourceUrl: "https://private:password@example.com/" },
  ]);
  const result = await getKoreanProducts();
  if (!result.ok) throw new Error(result.message);
  expect(result.products[0]).toEqual({
    id: "crawler-hash", productName: "Snack", productNameEN: "Snack",
    manufacturer: null, manufacturerEN: null, description: null, descriptionEN: null,
    releaseDate: null, priceKRW: null, sourceUrl: null,
  });
  expect(result.products[1]).toEqual(expect.objectContaining({
    productName: "Unnamed product", releaseDate: "2026-11-27", priceKRW: 0, sourceUrl: null,
  }));
});

test("distinguishes an empty collection from a connection or query failure", async () => {
  cursor.toArray.mockResolvedValueOnce([]).mockRejectedValueOnce(new Error("private query details"));
  expect(await getKoreanProducts()).toEqual({ ok: true, products: [] });
  const unavailable = { ok: false, message: "Korean products are temporarily unavailable. Please try again." };
  expect(await getKoreanProducts()).toEqual(unavailable);
  jest.mocked(getMongoClient).mockRejectedValueOnce(new Error("mongodb://private:password@host"));
  expect(await getKoreanProducts()).toEqual(unavailable);
});
