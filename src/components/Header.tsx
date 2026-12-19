import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Menu, Search, ShoppingCart, X } from 'lucide-react';
import { CATEGORIES, PRODUCTS, formatBRLFull } from '../data/catalog';
import { AppRoute, CategoryId, CategoryInfo, Product } from '../types';
import { BrandMark } from './BrandLogo';
import { ProductArtwork } from './ProductArtwork';

interface HeaderProps {
  route: AppRoute;
  cartCount: number;
  categories?: CategoryInfo[];
  products?: Product[];
  onNavigate: (route: AppRoute) => void;
}

export const Header: React.FC<HeaderProps> = ({
  route,
  cartCount,
  categories = CATEGORIES,
  products = PRODUCTS,
  onNavigate,
}) => {
  const [searchText, setSearchText] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const suggestions = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          (p.size && p.size.toLowerCase().includes(q))
      )
      .slice(0, 8);
  }, [searchText, products]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchText.trim();
    if (!q) return;
    setDropdownOpen(false);
    setMobileSearchOpen(false);
    onNavigate({ view: 'search', query: q });
  };

  const activeCategoryId: CategoryId | null =
    route.view === 'category' ? route.categoryId : null;

  return (
    <>
      {/* Sticky Top Bar (56px mobile, 64px desktop — stays well within mobile sticky budget) */}
      <header className="sticky top-0 z-40 bg-[#0E4D28] text-white shadow-sm">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-8">
          {/* Left: Mobile Menu + Brand Wordmark */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menu de categorias"
              className="md:hidden w-10 h-10 -ml-2 flex items-center justify-center rounded-md text-white hover:bg-white/10 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ view: 'home' })}
              className="flex items-center gap-2.5 shrink-0 whitespace-nowrap group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded-md"
            >
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-white flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105">
                <BrandMark className="w-4 h-4 sm:w-5 sm:h-5" inverted />
              </span>
              <span className="font-['Plus_Jakarta_Sans'] font-bold text-base sm:text-lg tracking-tight text-white">
                mateus imports
              </span>
            </button>
          </div>

          {/* Center-Right: Desktop Search Input with Live Autocomplete */}
          <div ref={searchRef} className="relative flex-1 max-w-md hidden md:block">
            <form onSubmit={handleSubmit} className="flex items-center">
              <div className="relative w-full">
                <input
                  type="text"
                  value={searchText}
                  onFocus={() => setDropdownOpen(true)}
                  onChange={(e) => {
                    setSearchText(e.target.value);
                    setDropdownOpen(true);
                  }}
                  placeholder="Buscar produto"
                  aria-label="Buscar produto"
                  className="w-full h-10 pl-3.5 pr-9 rounded-l-md bg-white text-[#141715] text-sm placeholder:text-neutral-500 focus:outline-none"
                />
                {searchText && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchText('');
                      setDropdownOpen(false);
                    }}
                    aria-label="Limpar busca"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                aria-label="Pesquisar"
                className="h-10 px-3.5 bg-[#0A3A1E] hover:bg-[#082E18] text-white rounded-r-md border border-l-0 border-white/15 flex items-center justify-center transition-colors shrink-0"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            {dropdownOpen && searchText.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white text-[#141715] rounded-lg shadow-xl border border-neutral-200 overflow-hidden z-50 max-h-[380px] overflow-y-auto">
                {suggestions.length === 0 ? (
                  <div className="px-4 py-3 text-sm text-neutral-500">
                    Nenhum produto encontrado para &ldquo;{searchText}&rdquo;.
                  </div>
                ) : (
                  <ul className="divide-y divide-neutral-100">
                    {suggestions.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setDropdownOpen(false);
                            onNavigate({ view: 'product', productId: item.id });
                          }}
                          className="w-full px-3 py-2.5 flex items-center gap-3 text-left hover:bg-[#F5F5F2] transition-colors"
                        >
                          <div className="w-10 h-10 rounded overflow-hidden shrink-0 border border-neutral-200">
                            <ProductArtwork product={item} compact />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-[#141715] truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-neutral-500 truncate">
                              {item.categoryLabel}
                            </p>
                          </div>
                          <span className="text-xs font-semibold text-[#0E4D28] tabular-nums whitespace-nowrap">
                            {formatBRLFull(item.price)}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* Right: Mobile Search Toggle + Cart Action */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileSearchOpen((prev) => !prev)}
              aria-label="Buscar produto"
              className="md:hidden w-10 h-10 flex items-center justify-center rounded-md text-white hover:bg-white/10 transition-colors"
            >
              {mobileSearchOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Search className="w-5 h-5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ view: 'cart' })}
              aria-label={`Abrir carrinho (${cartCount} itens)`}
              className="relative inline-flex items-center gap-2 min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-md text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white"
            >
              <ShoppingCart className="w-5 h-5" />
              <span className="hidden lg:inline text-sm font-medium">Carrinho</span>
              {cartCount > 0 && (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#C8A23C] text-[#141715] text-xs font-bold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Expandable Mobile Search Bar */}
        {mobileSearchOpen && (
          <div className="md:hidden px-4 pb-3 border-t border-white/10 pt-2.5 bg-[#0A3A1E]">
            <form onSubmit={handleSubmit} className="flex items-center">
              <input
                type="text"
                autoFocus
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Buscar camisetas, shorts, relógios..."
                aria-label="Buscar produto"
                className="w-full h-11 pl-3.5 pr-3 rounded-l-md bg-white text-[#141715] text-sm placeholder:text-neutral-500 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Pesquisar"
                className="h-11 px-4 bg-[#C8A23C] text-[#141715] font-semibold text-sm rounded-r-md flex items-center justify-center shrink-0"
              >
                Buscar
              </button>
            </form>
            {searchText.trim().length > 0 && suggestions.length > 0 && (
              <ul className="mt-2 bg-white text-[#141715] rounded-md shadow-lg divide-y divide-neutral-100 max-h-60 overflow-y-auto">
                {suggestions.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileSearchOpen(false);
                        onNavigate({ view: 'product', productId: item.id });
                      }}
                      className="w-full px-3 py-2.5 flex items-center gap-3 text-left"
                    >
                      <div className="w-9 h-9 rounded overflow-hidden shrink-0 border border-neutral-200">
                        <ProductArtwork product={item} compact />
                      </div>
                      <span className="flex-1 text-sm font-medium truncate">
                        {item.name}
                      </span>
                      <span className="text-xs font-bold text-[#0E4D28] tabular-nums">
                        {formatBRLFull(item.price)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </header>

      {/* Secondary Single-Row Category Strip (Non-sticky on mobile to protect viewport height, sticky on desktop) */}
      <nav
        aria-label="Categorias da loja"
        className="bg-white border-b border-neutral-200 md:sticky md:top-16 z-30"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-5 sm:gap-6 overflow-x-auto no-scrollbar h-11">
            {categories.map((cat) => {
              const isActive = activeCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onNavigate({ view: 'category', categoryId: cat.id })}
                  className={`relative h-full flex items-center text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#0E4D28] font-semibold'
                      : 'text-neutral-600 hover:text-[#141715]'
                  }`}
                >
                  {cat.shortName}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0E4D28]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-[82%] max-w-xs bg-white h-full shadow-2xl flex flex-col z-10">
            <div className="bg-[#0E4D28] text-white px-4 h-14 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded bg-white flex items-center justify-center">
                  <BrandMark className="w-4 h-4" inverted />
                </span>
                <span className="font-['Plus_Jakarta_Sans'] font-bold text-base">
                  mateus imports
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Fechar menu"
                className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-3 px-3 space-y-1">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate({ view: 'home' });
                }}
                className="w-full min-h-[44px] px-3 rounded-md text-left text-sm font-semibold text-[#141715] hover:bg-[#F5F5F2]"
              >
                Início
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate({ view: 'offers' });
                }}
                className="w-full min-h-[44px] px-3 rounded-md text-left text-sm font-semibold text-[#0E4D28] hover:bg-[#F5F5F2]"
              >
                Em oferta
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate({ view: 'arrivals' });
                }}
                className="w-full min-h-[44px] px-3 rounded-md text-left text-sm font-semibold text-[#141715] hover:bg-[#F5F5F2]"
              >
                Novidades
              </button>

              <div className="pt-3 pb-1 px-3 text-xs font-semibold text-neutral-400">
                Categorias
              </div>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate({ view: 'category', categoryId: cat.id });
                  }}
                  className={`w-full min-h-[44px] px-3 rounded-md text-left text-sm transition-colors ${
                    activeCategoryId === cat.id
                      ? 'bg-[#0E4D28]/10 text-[#0E4D28] font-semibold'
                      : 'text-neutral-700 hover:bg-[#F5F5F2]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
