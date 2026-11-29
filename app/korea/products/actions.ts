"use server";

import { getMongoClient } from "../../../lib/mongodb";
import type { KoreanProductsResult } from "./types";

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function releaseDate(value: unknown): string | null {
  const date = value instanceof Date
    ? Number.isFinite(value.getTime()) ? value.toISOString().slice(0, 10) : null
    : text(value);
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date ? date : null;
}

function sourceUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export async function getKoreanProducts(): Promise<KoreanProductsResult> {
  try {
    const client = await getMongoClient();
    const documents = await client.db("ghg-master-api-v1").collection("koreanProducts")
      .find({}, { projection: {
        productName: 1, productNameEN: 1, manufacturer: 1, manufacturerEN: 1,
        description: 1, descriptionEN: 1, releaseDate: 1, priceKRW: 1, sourceUrl: 1,
      } })
      .sort({ crawledAt: -1, _id: -1 })
      .limit(100)
      .maxTimeMS(5000)
      .toArray();

    return { ok: true, products: documents.map(document => ({
      id: String(document._id),
      productName: text(document.productName) || text(document.productNameEN) || "Unnamed product",
      productNameEN: text(document.productNameEN),
      manufacturer: text(document.manufacturer),
      manufacturerEN: text(document.manufacturerEN),
      description: text(document.description),
      descriptionEN: text(document.descriptionEN),
      releaseDate: releaseDate(document.releaseDate),
      priceKRW: typeof document.priceKRW === "number" && Number.isFinite(document.priceKRW) && document.priceKRW >= 0
        ? document.priceKRW : null,
      sourceUrl: sourceUrl(document.sourceUrl),
    })) };
  } catch {
    return { ok: false, message: "Korean products are temporarily unavailable. Please try again." };
  }
}
