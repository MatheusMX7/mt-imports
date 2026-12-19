import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  ExternalLink,
  FolderTree,
  LogOut,
  Package,
  ShoppingBag,
} from 'lucide-react';
import { BrandMark } from '../components/BrandLogo';
import type { CategoryInfo, Order, Product } from '../types';
import { AdminCategories } from './AdminCategories';
import { AdminDashboard } from './AdminDashboard';
import { AdminLogin } from './AdminLogin';
import { AdminOrders } from './AdminOrders';
import { AdminProducts } from './AdminProducts';

type AdminTab = 'dashboard' | 'products' | 'categories' | 'orders';

interface AdminAppProps {
  onBackToStore: () => void;
  onCatalogMutated: () => Promise<void>;
}

export const AdminApp: React.FC<AdminAppProps> = ({
  onBackToStore,
  onCatalogMutated,
}) => {
  // Auth token stored strictly in React memory (never localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  const loadOverview = useCallback(
    async (authToken: string) => {
      setLoading(true);
      try {
        const res = await fetch('/api/admin/overview', {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        if (res.status === 401) {
          setToken(null);
          return;
        }
        const data = (await res.json()) as {
          categories?: CategoryInfo[];
          products?: Product[];
          orders?: Order[];
        };
        if (data.categories) setCategories(data.categories);
        if (data.products) setProducts(data.products);
        if (data.orders) setOrders(data.orders);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (token) {
      void loadOverview(token);
    }
  }, [token, loadOverview]);

  const handleRefresh = useCallback(async () => {
    if (!token) return;
    await Promise.all([loadOverview(token), onCatalogMutated()]);
  }, [token, loadOverview, onCatalogMutated]);

  if (!token) {
    return (
      <AdminLogin
        onSuccess={(newToken) => setToken(newToken)}
        onBackToStore={onBackToStore}
      />
    );
  }

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <BarChart3 className="w-4 h-4" />,
    },
    {
      id: 'products',
      label: 'Produtos',
      icon: <Package className="w-4 h-4" />,
    },
    {
      id: 'categories',
      label: 'Categorias',
      icon: <FolderTree className="w-4 h-4" />,
    },
    {
      id: 'orders',
      label: 'Pedidos',
      icon: <ShoppingBag className="w-4 h-4" />,
    },
  ];

  const tabTitles: Record<AdminTab, string> = {
    dashboard: 'Visão Geral & Lucros',
    products: 'Cadastro de Produtos',
    categories: 'Cadastro de Categorias',
    orders: 'Pedidos & Vendas',
  };

  return (
    <div className="min-h-screen bg-[#F5F5F3] text-[#141715] flex flex-col">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-30 bg-[#0E4D28] text-white h-16 border-b border-black/10">
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-8 h-8 rounded bg-white flex items-center justify-center shrink-0">
              <BrandMark className="w-5 h-5" inverted />
            </span>
            <span className="font-['Plus_Jakarta_Sans'] font-bold text-sm sm:text-base tracking-wide truncate">
              MATEUS IMPORTS · ADMIN
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md border border-white/25 hover:bg-white/10 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Ver loja
            </button>
            <button
              type="button"
              onClick={() => setToken(null)}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md border border-white/25 hover:bg-white/10 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sair
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Tab Strip */}
      <nav className="lg:hidden bg-white border-b border-neutral-200 px-4 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              activeTab === item.id
                ? 'bg-[#0E4D28] text-white'
                : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>

      {/* Main Workspace Container */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex gap-8 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-56 shrink-0 sticky top-24 space-y-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-md text-sm font-medium transition-colors text-left ${
                  isActive
                    ? 'bg-white text-[#0E4D28] font-semibold border border-neutral-200 shadow-xs'
                    : 'text-neutral-600 hover:text-[#141715] hover:bg-white/60'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Content Viewport */}
        <main className="flex-1 min-w-0 space-y-6">
          <div className="flex items-center justify-between gap-4 border-b border-neutral-200 pb-4">
            <div>
              <p className="text-xs text-neutral-500">
                Admin / {navItems.find((n) => n.id === activeTab)?.label}
              </p>
              <h1 className="font-['Plus_Jakarta_Sans'] text-xl sm:text-2xl font-bold text-[#141715] mt-0.5">
                {tabTitles[activeTab]}
              </h1>
            </div>
          </div>

          {loading && products.length === 0 ? (
            <div className="py-16 text-center text-sm text-neutral-500">
              Carregando dados da loja...
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <AdminDashboard
                  products={products}
                  categories={categories}
                  orders={orders}
                  onGoToOrders={() => setActiveTab('orders')}
                  onGoToProducts={() => setActiveTab('products')}
                />
              )}
              {activeTab === 'products' && (
                <AdminProducts
                  token={token}
                  categories={categories}
                  products={products}
                  onRefresh={handleRefresh}
                />
              )}
              {activeTab === 'categories' && (
                <AdminCategories
                  token={token}
                  categories={categories}
                  products={products}
                  onRefresh={handleRefresh}
                />
              )}
              {activeTab === 'orders' && (
                <AdminOrders
                  token={token}
                  orders={orders}
                  products={products}
                  onRefresh={handleRefresh}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};
