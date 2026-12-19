import React, { useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { PRODUCTS, getCategoryById, getProductsByCategory } from '../data/catalog';
import { AppRoute, CategoryInfo, Product } from '../types';
import { ProductCard } from './ProductCard';

type SortOption = 'recent' | 'price-asc' | 'price-desc' | 'name-asc';

interface CatalogViewProps {
  route: Extract<
    AppRoute,
    { view: 'category' | 'offers' | 'arrivals' | 'all' | 'search' }
  >;
  categories?: CategoryInfo[];
  products?: Product[];
  onNavigate: (route: AppRoute) => void;
  onQuickAdd: (productId: string) => void;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  route,
  categories,
  products = PRODUCTS,
  onNavigate,
  onQuickAdd,
}) => {
  const [sortBy, setSortBy] = useState<SortOption>('recent');

  const { title, baseProducts } = useMemo<{
    title: string;
    baseProducts: Product[];
  }>(() => {
    const activeProducts = products.filter((p) => p.inStock);
    if (route.view === 'category') {
      const cat = getCategoryById(route.categoryId, categories);
      return {
        title: cat ? cat.name : 'Categoria',
        baseProducts: getProductsByCategory(route.categoryId, activeProducts),
      };
    }
    if (route.view === 'offers') {
      return {
        title: 'Em oferta',
        baseProducts: activeProducts.filter((p) => p.isFeaturedOffer),
      };
    }
    if (route.view === 'arrivals') {
      return {
        title: 'Novidades',
        baseProducts: activeProducts.filter((p) => p.isNewArrival),
      };
    }
    if (route.view === 'search') {
      const q = route.query.trim().toLowerCase();
      return {
        title: `Resultados para "${route.query}"`,
        baseProducts: activeProducts.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.categoryLabel.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q)
        ),
      };
    }
    return {
      title: 'Todos os produtos',
      baseProducts: activeProducts,
    };
  }, [route, categories, products]);

  const sortedProducts = useMemo(() => {
    const list = [...baseProducts];
    if (sortBy === 'price-asc') {
      return list.sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return list.sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'name-asc') {
      return list.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
    }
    return list;
  }, [baseProducts, sortBy]);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-10 min-h-[60vh]">
      <button
        type="button"
        onClick={() => onNavigate({ view: 'home' })}
        className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-neutral-500 hover:text-[#141715] mb-5 min-h-[36px] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar para o início
      </button>

      <h1 className="font-['Plus_Jakarta_Sans'] text-2xl sm:text-3xl lg:text-4xl font-bold text-[#141715] tracking-tight">
        {title}
      </h1>

      <div className="mt-4 mb-7 pb-4 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-neutral-500 tabular-nums">
          {sortedProducts.length}{' '}
          {sortedProducts.length === 1 ? 'produto' : 'produtos'}
        </p>

        <div className="flex items-center gap-2">
          <label htmlFor="catalog-sort" className="text-xs text-neutral-500 sr-only">
            Ordenar por
          </label>
          <select
            id="catalog-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="h-10 px-3 rounded-md border border-neutral-300 bg-white text-sm text-[#141715] focus:outline-none focus:border-[#0E4D28]"
          >
            <option value="recent">Mais recentes</option>
            <option value="price-asc">Menor preço</option>
            <option value="price-desc">Maior preço</option>
            <option value="name-asc">Nome A–Z</option>
          </select>
        </div>
      </div>

      {sortedProducts.length === 0 ? (
        <div className="py-16 text-center space-y-4">
          <p className="text-base text-neutral-600">
            Nenhum produto encontrado nesta seleção.
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'home' })}
            className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-md bg-[#0E4D28] text-white text-sm font-semibold hover:bg-[#0A3A1E] transition-colors"
          >
            Explorar categorias
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {sortedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={(id) => onNavigate({ view: 'product', productId: id })}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      )}
    </div>
  );
};
