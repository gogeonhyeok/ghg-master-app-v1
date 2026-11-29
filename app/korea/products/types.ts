export type KoreanProduct = {
  id: string;
  productName: string;
  productNameEN: string | null;
  manufacturer: string | null;
  manufacturerEN: string | null;
  description: string | null;
  descriptionEN: string | null;
  releaseDate: string | null;
  priceKRW: number | null;
  sourceUrl: string | null;
};

export type KoreanProductsResult =
  | { ok: true; products: KoreanProduct[] }
  | { ok: false; message: string };
