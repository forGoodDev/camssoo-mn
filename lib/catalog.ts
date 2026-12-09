import catalogData from "@/data/catalog.json";

export interface Category {
  id: number;
  name: string;
  parent: number | null;
  order: number;
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  path: string;
  shortDescription: string;
  categories: number[];
  price: number | null;
  sale: number | null;
  featured: boolean;
  images: string[];
}

export interface CatalogSnapshot {
  source: string;
  capturedAt: string;
  sourceTotal: number;
  categories: Category[];
  products: Product[];
}

export const catalog = catalogData as CatalogSnapshot;

export const featuredProducts: Product[] = catalog.products
  .filter((p) => p.images.length > 0)
  .slice(0, 6);

export function effectivePrice(p: Product): number {
  return p.sale ?? p.price ?? 0;
}

export function formatMnt(amount: number | null): string {
  if (amount === null || !Number.isFinite(amount)) return "Үнэ лавлах";
  return `${amount.toLocaleString("en-US")} ₮`;
}

export function productUrl(p: Product): string {
  return `${catalog.source}${p.path}`;
}

export function categoryName(id: number): string {
  return catalog.categories.find((c) => c.id === id)?.name ?? "";
}
