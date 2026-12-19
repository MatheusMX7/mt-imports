import type { CategoryId, CategoryInfo, Product } from '../types';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS } from './seed';

export const STORE_CONFIG = {
  brandName: 'mateus imports',
  whatsappNumber: '5575998530508',
  whatsappDisplay: '5575998530508',
  instagram: '@mateusimports_',
  address: 'Rua Nelson Pereira de Lima, Praça 5 Horas',
  shortAddress: 'Rua Nelson Pereira de Lima',
  motoboyFee: 5,
};

export let CATEGORIES: CategoryInfo[] = INITIAL_CATEGORIES;
export let PRODUCTS: Product[] = INITIAL_PRODUCTS;

export function syncCatalogSnapshot(
  categories: CategoryInfo[],
  products: Product[]
): void {
  CATEGORIES = categories;
  PRODUCTS = products;
}

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

export function formatBRLFull(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function getCategoryById(
  id: CategoryId,
  list: CategoryInfo[] = CATEGORIES
): CategoryInfo | undefined {
  return list.find((c) => c.id === id);
}

export function getProductById(
  id: string,
  list: Product[] = PRODUCTS
): Product | undefined {
  return list.find((p) => p.id === id);
}

export function getProductsByCategory(
  id: CategoryId,
  list: Product[] = PRODUCTS
): Product[] {
  return list.filter((p) => p.categoryId === id);
}
