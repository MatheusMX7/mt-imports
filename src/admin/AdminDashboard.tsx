import React, { useMemo, useState } from 'react';
import { formatBRL, formatBRLFull } from '../data/catalog';
import type { CategoryInfo, Order, Product } from '../types';

interface AdminDashboardProps {
  products: Product[];
  categories: CategoryInfo[];
  orders: Order[];
  onGoToOrders: () => void;
  onGoToProducts: () => void;
}

const MONTH_LABELS = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  products,
  categories,
  orders,
  onGoToOrders,
  onGoToProducts,
}) => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const currentDate = now.getDate();

  const availableYears = useMemo(() => {
    const yrs = new Set<number>([currentYear, currentYear - 1]);
    orders.forEach((o) => yrs.add(new Date(o.createdAt).getFullYear()));
    return Array.from(yrs).sort((a, b) => b - a);
  }, [orders, currentYear]);

  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);

  const metrics = useMemo(() => {
    const completed = orders.filter((o) => o.status === 'Concluído');
    const pending = orders.filter((o) => o.status === 'Pendente');
    const activeOrders = orders.filter((o) => o.status !== 'Cancelado');

    const isSameDay = (d: Date) =>
      d.getFullYear() === currentYear &&
      d.getMonth() === currentMonth &&
      d.getDate() === currentDate;

    const isSameMonth = (d: Date, year: number, month: number) =>
      d.getFullYear() === year && d.getMonth() === month;

    // Profits (only Concluído orders count toward realized profit & revenue)
    const monthCompleted = completed.filter((o) =>
      isSameMonth(new Date(o.createdAt), currentYear, currentMonth)
    );
    const prevMonthDate = new Date(currentYear, currentMonth - 1, 1);
    const prevMonthCompleted = completed.filter((o) =>
      isSameMonth(
        new Date(o.createdAt),
        prevMonthDate.getFullYear(),
        prevMonthDate.getMonth()
      )
    );

    const yearCompleted = completed.filter(
      (o) => new Date(o.createdAt).getFullYear() === currentYear
    );
    const lastYearCompleted = completed.filter(
      (o) => new Date(o.createdAt).getFullYear() === currentYear - 1
    );

    const sumProfit = (list: Order[]) =>
      list.reduce((s, o) => s + o.profit, 0);
    const sumRevenue = (list: Order[]) =>
      list.reduce((s, o) => s + o.total, 0);

    const monthProfit = sumProfit(monthCompleted);
    const monthRevenue = sumRevenue(monthCompleted);
    const prevMonthProfit = sumProfit(prevMonthCompleted);

    const yearProfit = sumProfit(yearCompleted);
    const yearRevenue = sumRevenue(yearCompleted);
    const lastYearProfit = sumProfit(lastYearCompleted);
    const lastYearRevenue = sumRevenue(lastYearCompleted);

    // Order counts (all non-cancelled orders so the owner sees real incoming demand too)
    const ordersToday = activeOrders.filter((o) =>
      isSameDay(new Date(o.createdAt))
    ).length;
    const ordersThisMonth = activeOrders.filter((o) =>
      isSameMonth(new Date(o.createdAt), currentYear, currentMonth)
    ).length;
    const ordersThisYear = activeOrders.filter(
      (o) => new Date(o.createdAt).getFullYear() === currentYear
    ).length;

    const avgTicket =
      completed.length > 0 ? sumRevenue(completed) / completed.length : 0;

    const inStockCount = products.filter((p) => p.inStock).length;
    const outOfStockCount = products.length - inStockCount;

    return {
      monthProfit,
      monthRevenue,
      prevMonthProfit,
      yearProfit,
      yearRevenue,
      lastYearProfit,
      lastYearRevenue,
      ordersToday,
      ordersThisMonth,
      ordersThisYear,
      totalOrders: orders.length,
      completedCount: completed.length,
      pendingCount: pending.length,
      avgTicket,
      inStockCount,
      outOfStockCount,
    };
  }, [orders, products, currentYear, currentMonth, currentDate]);

  // Monthly data for selectedYear
  const monthlyStats = useMemo(() => {
    const months = Array.from({ length: 12 }, (_, idx) => ({
      monthIndex: idx,
      label: MONTH_LABELS[idx],
      profit: 0,
      revenue: 0,
      orderCount: 0,
    }));

    orders.forEach((order) => {
      const d = new Date(order.createdAt);
      if (d.getFullYear() !== selectedYear) return;
      const m = d.getMonth();
      if (order.status !== 'Cancelado') {
        months[m].orderCount += 1;
      }
      if (order.status === 'Concluído') {
        months[m].profit += order.profit;
        months[m].revenue += order.total;
      }
    });

    return months;
  }, [orders, selectedYear]);

  const maxMonthlyRevenue = Math.max(
    100,
    ...monthlyStats.map((m) => m.revenue)
  );
  const maxMonthlyOrders = Math.max(
    2,
    ...monthlyStats.map((m) => m.orderCount)
  );

  // Top products & categories across completed orders
  const { topProducts, categoryBreakdown } = useMemo(() => {
    const prodMap = new Map<
      string,
      { name: string; qty: number; profit: number; revenue: number }
    >();
    const catMap = new Map<
      string,
      { label: string; qty: number; profit: number; revenue: number }
    >();

    orders
      .filter((o) => o.status === 'Concluído')
      .forEach((order) => {
        order.items.forEach((item) => {
          const itemProfit = (item.unitPrice - item.unitCost) * item.quantity;
          const itemRev = item.unitPrice * item.quantity;

          const existingProd = prodMap.get(item.productId) || {
            name: item.name,
            qty: 0,
            profit: 0,
            revenue: 0,
          };
          existingProd.qty += item.quantity;
          existingProd.profit += itemProfit;
          existingProd.revenue += itemRev;
          prodMap.set(item.productId, existingProd);

          const existingCat = catMap.get(item.categoryId) || {
            label: item.categoryLabel,
            qty: 0,
            profit: 0,
            revenue: 0,
          };
          existingCat.qty += item.quantity;
          existingCat.profit += itemProfit;
          existingCat.revenue += itemRev;
          catMap.set(item.categoryId, existingCat);
        });
      });

    const topProductsList = Array.from(prodMap.values())
      .sort((a, b) => b.qty - a.qty || b.profit - a.profit)
      .slice(0, 5);
    const categoryList = Array.from(catMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);

    return { topProducts: topProductsList, categoryBreakdown: categoryList };
  }, [orders]);

  const maxCatRevenue = Math.max(
    1,
    ...categoryBreakdown.map((c) => c.revenue)
  );

  return (
    <div className="space-y-6">
      {/* Primary Financial & Order KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 sm:p-5 rounded-lg border border-neutral-200 bg-white">
          <p className="text-xs font-medium text-neutral-500">Lucro do mês</p>
          <p className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#0E4D28] mt-1.5 tabular-nums">
            {formatBRLFull(metrics.monthProfit)}
          </p>
          <p className="text-xs text-neutral-500 mt-1 tabular-nums">
            Faturamento: {formatBRLFull(metrics.monthRevenue)}
          </p>
        </div>

        <div className="p-4 sm:p-5 rounded-lg border border-neutral-200 bg-white">
          <p className="text-xs font-medium text-neutral-500">
            Lucro do ano ({currentYear})
          </p>
          <p className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#141715] mt-1.5 tabular-nums">
            {formatBRLFull(metrics.yearProfit)}
          </p>
          <p className="text-xs text-neutral-500 mt-1 tabular-nums">
            Faturamento: {formatBRLFull(metrics.yearRevenue)}
          </p>
        </div>

        <div className="p-4 sm:p-5 rounded-lg border border-neutral-200 bg-white">
          <p className="text-xs font-medium text-neutral-500">
            Lucro ano passado ({currentYear - 1})
          </p>
          <p className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#141715] mt-1.5 tabular-nums">
            {formatBRLFull(metrics.lastYearProfit)}
          </p>
          <p className="text-xs text-neutral-500 mt-1 tabular-nums">
            Faturamento: {formatBRLFull(metrics.lastYearRevenue)}
          </p>
        </div>

        <div className="p-4 sm:p-5 rounded-lg border border-neutral-200 bg-white">
          <p className="text-xs font-medium text-neutral-500">
            Ticket médio (concluídos)
          </p>
          <p className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#141715] mt-1.5 tabular-nums">
            {formatBRLFull(metrics.avgTicket)}
          </p>
          <p className="text-xs text-neutral-500 mt-1 tabular-nums">
            {metrics.completedCount} concluídos · {metrics.pendingCount} pendentes
          </p>
        </div>
      </div>

      {/* Order Volume & Catalog KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <button
          type="button"
          onClick={onGoToOrders}
          className="p-4 rounded-lg border border-neutral-200 bg-white hover:border-[#0E4D28]/40 text-left transition-colors"
        >
          <p className="text-xs font-medium text-neutral-500">Pedidos hoje</p>
          <p className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#141715] mt-1 tabular-nums">
            {metrics.ordersToday}
          </p>
        </button>

        <button
          type="button"
          onClick={onGoToOrders}
          className="p-4 rounded-lg border border-neutral-200 bg-white hover:border-[#0E4D28]/40 text-left transition-colors"
        >
          <p className="text-xs font-medium text-neutral-500">Pedidos no mês</p>
          <p className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#141715] mt-1 tabular-nums">
            {metrics.ordersThisMonth}
          </p>
        </button>

        <button
          type="button"
          onClick={onGoToOrders}
          className="p-4 rounded-lg border border-neutral-200 bg-white hover:border-[#0E4D28]/40 text-left transition-colors"
        >
          <p className="text-xs font-medium text-neutral-500">
            Pedidos no ano ({currentYear})
          </p>
          <p className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#141715] mt-1 tabular-nums">
            {metrics.ordersThisYear}
          </p>
        </button>

        <button
          type="button"
          onClick={onGoToProducts}
          className="p-4 rounded-lg border border-neutral-200 bg-white hover:border-[#0E4D28]/40 text-left transition-colors"
        >
          <p className="text-xs font-medium text-neutral-500">
            Produtos cadastrados
          </p>
          <p className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#141715] mt-1 tabular-nums">
            {products.length}
          </p>
          <p className="text-[11px] text-neutral-400 mt-0.5 tabular-nums">
            {metrics.inStockCount} em estoque · {metrics.outOfStockCount}{' '}
            esgotados
          </p>
        </button>

        <div className="p-4 rounded-lg border border-neutral-200 bg-white col-span-2 sm:col-span-1">
          <p className="text-xs font-medium text-neutral-500">
            Total de categorias
          </p>
          <p className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#141715] mt-1 tabular-nums">
            {categories.length}
          </p>
          <p className="text-[11px] text-neutral-400 mt-0.5">Ativas no site</p>
        </div>
      </div>

      <p className="text-xs text-neutral-500">
        Lucro e faturamento consideram apenas pedidos marcados como{' '}
        <strong className="text-[#141715]">Concluído</strong>; pedidos
        cancelados ficam fora das contagens.
      </p>

      {/* Annual Interactive Bar Charts */}
      <div className="p-5 sm:p-6 rounded-lg border border-neutral-200 bg-white space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-['Plus_Jakarta_Sans'] text-base sm:text-lg font-bold text-[#141715]">
              Desempenho mensal — {selectedYear}
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Passe o cursor sobre um mês para ver lucro, faturamento e pedidos
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-3 text-xs text-neutral-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#0E4D28]" />
                Lucro líquido
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#C8A23C]/50" />
                Faturamento bruto
              </span>
            </div>

            <select
              aria-label="Selecionar ano"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="h-9 px-3 rounded-md border border-neutral-300 bg-white text-sm font-medium text-[#141715] focus:outline-none focus:border-[#0E4D28]"
            >
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Chart 1: Lucro e Faturamento por Mês */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#141715]">
              Lucro e Faturamento por mês
            </h3>
            {hoveredMonth !== null && (
              <span className="text-xs font-medium text-[#0E4D28] tabular-nums">
                {monthlyStats[hoveredMonth].label}: Lucro{' '}
                {formatBRLFull(monthlyStats[hoveredMonth].profit)} · Fat.{' '}
                {formatBRLFull(monthlyStats[hoveredMonth].revenue)}
              </span>
            )}
          </div>

          <div className="h-44 flex items-end gap-1.5 sm:gap-3 pt-6 pb-2 border-b border-neutral-200">
            {monthlyStats.map((m) => {
              const revPct = Math.round((m.revenue / maxMonthlyRevenue) * 100);
              const profPct = Math.round((m.profit / maxMonthlyRevenue) * 100);
              const isHovered = hoveredMonth === m.monthIndex;

              return (
                <div
                  key={m.label}
                  onMouseEnter={() => setHoveredMonth(m.monthIndex)}
                  onMouseLeave={() => setHoveredMonth(null)}
                  className="flex-1 h-full flex flex-col items-center justify-end group relative"
                >
                  {/* Floating Value */}
                  {m.profit > 0 && (
                    <span
                      className={`text-[10px] font-semibold tabular-nums mb-1 transition-opacity ${
                        isHovered
                          ? 'opacity-100 text-[#0E4D28]'
                          : 'opacity-0 sm:opacity-75 text-neutral-500'
                      }`}
                    >
                      {formatBRL(m.profit)}
                    </span>
                  )}

                  {/* Stacked/Overlaid Revenue + Profit Bars */}
                  <div className="w-full max-w-[34px] h-[116px] flex items-end justify-center relative">
                    <div
                      className="w-full rounded-t bg-[#C8A23C]/35 transition-all duration-200 relative overflow-hidden"
                      style={{
                        height: `${m.revenue > 0 ? Math.max(6, revPct) : 2}%`,
                      }}
                    >
                      <div
                        className="absolute bottom-0 left-0 right-0 bg-[#0E4D28] group-hover:bg-[#146B38] rounded-t transition-all duration-200"
                        style={{
                          height:
                            m.revenue > 0
                              ? `${Math.min(
                                  100,
                                  Math.round((profPct / Math.max(1, revPct)) * 100)
                                )}%`
                              : '0%',
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-1.5 sm:gap-3">
            {monthlyStats.map((m) => (
              <span
                key={m.label}
                className="flex-1 text-center text-[11px] text-neutral-500 font-medium"
              >
                {m.label}
              </span>
            ))}
          </div>
        </div>

        {/* Chart 2: Pedidos por Mês */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#141715]">
              Pedidos por mês
            </h3>
            {hoveredMonth !== null && (
              <span className="text-xs font-medium text-neutral-700 tabular-nums">
                {monthlyStats[hoveredMonth].label}:{' '}
                {monthlyStats[hoveredMonth].orderCount}{' '}
                {monthlyStats[hoveredMonth].orderCount === 1
                  ? 'pedido'
                  : 'pedidos'}
              </span>
            )}
          </div>

          <div className="h-32 flex items-end gap-1.5 sm:gap-3 pt-4 pb-2 border-b border-neutral-200">
            {monthlyStats.map((m) => {
              const pct = Math.round((m.orderCount / maxMonthlyOrders) * 100);
              return (
                <div
                  key={m.label}
                  onMouseEnter={() => setHoveredMonth(m.monthIndex)}
                  onMouseLeave={() => setHoveredMonth(null)}
                  className="flex-1 h-full flex flex-col items-center justify-end group"
                >
                  {m.orderCount > 0 && (
                    <span className="text-[10px] font-semibold text-neutral-600 tabular-nums mb-1">
                      {m.orderCount}
                    </span>
                  )}
                  <div className="w-full max-w-[34px] h-[78px] flex items-end justify-center">
                    <div
                      className={`w-full rounded-t transition-all duration-200 ${
                        m.orderCount > 0
                          ? 'bg-[#141715] group-hover:bg-[#0E4D28]'
                          : 'bg-neutral-200'
                      }`}
                      style={{
                        height: `${m.orderCount > 0 ? Math.max(8, pct) : 3}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-1.5 sm:gap-3">
            {monthlyStats.map((m) => (
              <span
                key={m.label}
                className="flex-1 text-center text-[11px] text-neutral-500 font-medium"
              >
                {m.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Rankings: Mais vendidos & Vendas por categoria */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="p-5 sm:p-6 rounded-lg border border-neutral-200 bg-white space-y-4">
          <h3 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#141715]">
            Mais vendidos
          </h3>
          {topProducts.length === 0 ? (
            <p className="text-sm text-neutral-500 py-4">
              Ainda não há vendas concluídas registradas.
            </p>
          ) : (
            <div className="divide-y divide-neutral-100">
              {topProducts.map((item, idx) => (
                <div
                  key={item.name}
                  className="py-2.5 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-5 text-xs font-bold text-neutral-400 tabular-nums">
                      {idx + 1}.
                    </span>
                    <div className="min-w-0">
                      <p className="font-medium text-[#141715] truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-neutral-500 tabular-nums">
                        {item.qty} {item.qty === 1 ? 'unidade' : 'unidades'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <p className="font-semibold text-[#0E4D28]">
                      +{formatBRLFull(item.profit)}
                    </p>
                    <p className="text-[11px] text-neutral-400">
                      Fat. {formatBRL(item.revenue)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 sm:p-6 rounded-lg border border-neutral-200 bg-white space-y-4">
          <h3 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#141715]">
            Vendas por categoria
          </h3>
          {categoryBreakdown.length === 0 ? (
            <p className="text-sm text-neutral-500 py-4">
              Ainda não há vendas concluídas por categoria.
            </p>
          ) : (
            <div className="space-y-3.5">
              {categoryBreakdown.map((cat) => {
                const widthPct = Math.max(
                  6,
                  Math.round((cat.revenue / maxCatRevenue) * 100)
                );
                return (
                  <div key={cat.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="font-medium text-[#141715] truncate pr-2">
                        {cat.label}
                      </span>
                      <span className="text-neutral-600 tabular-nums shrink-0">
                        {formatBRLFull(cat.revenue)}{' '}
                        <span className="text-[#0E4D28] font-semibold">
                          (+{formatBRL(cat.profit)})
                        </span>
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-neutral-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0E4D28]"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
