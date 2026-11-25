export type ProductTag = "TULIS" | "MODERN" | "SILK" | "CAP";
export type ProductStatus = "AKTIF" | "NONAKTIF";
export type ProductSize = "S" | "M" | "L" | "XL" | "XXL";

export interface Category {
  id: number;
  name: string;
  slug: string;
  motif: string;
  imageUrl: string | null;
}

export interface ProductImage {
  id: number;
  url: string;
  position: number;
}

export interface ProductVariant {
  id: number;
  size: ProductSize;
  stock: number;
  costPrice: number | null;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  tag: ProductTag;
  price: number;
  description: string;
  details: string[];
  status: ProductStatus;
  category: Pick<Category, "id" | "name" | "slug">;
  images: ProductImage[];
  variants: ProductVariant[];
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductInput {
  name: string;
  slug?: string;
  categoryId: number;
  tag: ProductTag;
  price: number;
  description: string;
  details: string[];
  status: ProductStatus;
  variants: Array<{ size: ProductSize; stock: number; costPrice: number | null }>;
}

export interface ProductPage {
  items: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
