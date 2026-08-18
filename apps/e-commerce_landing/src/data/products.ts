// products.ts - Product data access layer
import productsData from './products.json';

export interface ProductFull {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  stock: number;
  rating: number;
  reviews: number;
  features: string[];
  image: string;
  badge?: string;
}

type ProductsStore = {
  store: {
    name: string;
    tagline: string;
    logo: string;
  };
  hero: {
    title: string;
    subtitle: string;
    cta: string;
    ctaLink: string;
  };
  products: ProductFull[];
};

const products = (productsData as ProductsStore).products;

/**
 * Get a product by its ID
 * @param id - The product ID to search for
 * @returns The product if found, undefined otherwise
 */
export function getProductById(id: string): ProductFull | undefined {
  return products.find(product => product.id === id);
}

/**
 * Get all products
 * @returns Array of all products
 */
export function getAllProducts(): ProductFull[] {
  return products;
}