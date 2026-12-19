import React, { useMemo, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { formatBRLFull } from '../data/catalog';
import type {
  DeliveryMethod,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
} from '../types';

interface AdminOrdersProps {
  token: string;
  orders: Order[];
  products: Product[];
  onRefresh: () => Promise<void>;
}

export const AdminOrders: React.FC<AdminOrdersProps> = ({
  token,
  orders,
  products,
  onRefresh,
}) => {
  const [statusFilter, setStatusFilter] = useState<'Todos' | OrderStatus>('Todos');
  const [showNewForm, setShowNewForm] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [productId, setProductId] = useState(products[0]?.id || '');
  const [quantity, setQuantity] = useState(1);
  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryMethod>('retirada');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');
  const [status, setStatus] = useState<OrderStatus>('Concluído');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [deletingOrder, setDeletingOrder] = useState<Order | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [deletingBusy, setDeletingBusy] = useState(false);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'Todos') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        setError('Erro ao atualizar status do pedido.');
        return;
      }
      await onRefresh();
    } catch {
      setError('Erro ao atualizar status do pedido.');
    }
  };

  const handleDeleteOrder = async () => {
    if (!deletingOrder) return;
    setDeletingBusy(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetch(
        `/api/admin/orders/${encodeURIComponent(deletingOrder.id)}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error || 'Não foi possível excluir o pedido.');
        setDeletingBusy(false);
        return;
      }
      setDeletingOrder(null);
      setSuccess('Pedido excluído. Os valores de lucro no painel foram recalculados.');
      await onRefresh();
    } catch {
      setError('Erro de conexão ao excluir pedido.');
    } finally {
      setDeletingBusy(false);
    }
  };

  const handleClearAllOrders = async () => {
    setDeletingBusy(true);
    setError('');
    setSuccess('');
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setError('Não foi possível limpar os pedidos.');
        setDeletingBusy(false);
        return;
      }
      setConfirmClearAll(false);
      setSuccess('Todos os pedidos foram removidos. O histórico e lucro agora começam do zero.');
      await onRefresh();
    } catch {
      setError('Erro de conexão ao limpar pedidos.');
    } finally {
      setDeletingBusy(false);
    }
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!customerName.trim() || !productId || quantity < 1) {
      setError('Preencha nome do cliente e selecione o item.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          productId,
          quantity,
          deliveryMethod,
          paymentMethod,
          status,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || 'Erro ao registrar pedido.');
        setSaving(false);
        return;
      }

      setCustomerName('');
      setCustomerPhone('');
      setQuantity(1);
      setShowNewForm(false);
      await onRefresh();
    } catch {
      setError('Erro de conexão.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-neutral-100 rounded-lg">
          {(['Todos', 'Concluído', 'Pendente', 'Cancelado'] as const).map(
            (tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  statusFilter === tab
                    ? 'bg-white text-[#141715] shadow-sm'
                    : 'text-neutral-600 hover:text-[#141715]'
                }`}
              >
                {tab}
              </button>
            )
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {orders.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setError('');
                setSuccess('');
                setConfirmClearAll(true);
              }}
              className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-md border border-red-200 bg-red-50/70 hover:bg-red-100 text-red-700 text-xs sm:text-sm font-semibold transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Limpar pedidos
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowNewForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md bg-[#0E4D28] hover:bg-[#0A3A1E] text-white text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            Registrar pedido / venda
          </button>
        </div>
      </div>

      {error && !showNewForm && (
        <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-[#0E4D28]">
          {success}
        </div>
      )}

      {showNewForm && (
        <form
          onSubmit={handleCreateOrder}
          className="p-5 sm:p-6 rounded-lg border border-neutral-200 bg-white space-y-4"
        >
          <h3 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#141715]">
            Registrar pedido manual (WhatsApp / Balcão)
          </h3>

          {error && (
            <div className="p-3 rounded bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700">
                Cliente *
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nome do cliente"
                className="w-full h-10 px-3 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#0E4D28]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700">
                WhatsApp
              </label>
              <input
                type="text"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="(75) 99999-9999"
                className="w-full h-10 px-3 rounded-md border border-neutral-300 text-sm focus:outline-none focus:border-[#0E4D28]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700">
                Produto *
              </label>
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full h-10 px-3 rounded-md border border-neutral-300 bg-white text-sm focus:outline-none focus:border-[#0E4D28]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {formatBRLFull(p.price)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700">
                Quantidade
              </label>
              <input
                type="number"
                min={1}
                max={99}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                className="w-full h-10 px-3 rounded-md border border-neutral-300 text-sm tabular-nums focus:outline-none focus:border-[#0E4D28]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700">
                Entrega / Pagamento
              </label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={deliveryMethod}
                  onChange={(e) =>
                    setDeliveryMethod(e.target.value as DeliveryMethod)
                  }
                  className="h-10 px-2.5 rounded-md border border-neutral-300 bg-white text-xs"
                >
                  <option value="retirada">Retirada</option>
                  <option value="motoboy">Motoboy</option>
                  <option value="correios">Correios</option>
                </select>
                <select
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as PaymentMethod)
                  }
                  className="h-10 px-2.5 rounded-md border border-neutral-300 bg-white text-xs"
                >
                  <option value="pix">PIX</option>
                  <option value="credito">Crédito</option>
                  <option value="debito">Débito</option>
                  <option value="dinheiro">Dinheiro</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700">
                Status inicial
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as OrderStatus)}
                className="w-full h-10 px-3 rounded-md border border-neutral-300 bg-white text-sm"
              >
                <option value="Concluído">Concluído</option>
                <option value="Pendente">Pendente</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="h-10 px-4 rounded-md border border-neutral-300 text-sm font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-10 px-5 rounded-md bg-[#0E4D28] text-white text-sm font-semibold"
            >
              {saving ? 'Salvando...' : 'Salvar pedido'}
            </button>
          </div>
        </form>
      )}

      {/* Orders Table */}
      <div className="rounded-lg border border-neutral-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50/70 text-xs font-semibold text-neutral-500">
                <th className="py-3 px-4">Pedido</th>
                <th className="py-3 px-4">Data</th>
                <th className="py-3 px-4">Cliente</th>
                <th className="py-3 px-4">Itens</th>
                <th className="py-3 px-4 text-right">Total</th>
                <th className="py-3 px-4 text-right">Lucro</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-10 text-center text-sm text-neutral-500"
                  >
                    Nenhum pedido encontrado neste filtro.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const dt = new Date(order.createdAt);
                  const dateFormatted = dt.toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: '2-digit',
                  });
                  return (
                    <tr key={order.id} className="hover:bg-neutral-50/70">
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-[#141715] whitespace-nowrap">
                        {order.id}
                      </td>
                      <td className="py-3 px-4 text-xs text-neutral-500 tabular-nums whitespace-nowrap">
                        {dateFormatted}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-[#141715]">
                          {order.customerName}
                        </p>
                        <p className="text-xs text-neutral-500 tabular-nums">
                          {order.customerPhone}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-xs text-neutral-600 max-w-[240px]">
                        {order.items
                          .map((i) => `${i.quantity}x ${i.name}`)
                          .join(', ')}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold tabular-nums whitespace-nowrap">
                        {formatBRLFull(order.total)}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-[#0E4D28] tabular-nums whitespace-nowrap">
                        +{formatBRLFull(order.profit)}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          aria-label={`Status do pedido ${order.id}`}
                          value={order.status}
                          onChange={(e) =>
                            handleStatusChange(
                              order.id,
                              e.target.value as OrderStatus
                            )
                          }
                          className={`h-8 px-2.5 rounded text-xs font-semibold border focus:outline-none ${
                            order.status === 'Concluído'
                              ? 'bg-emerald-50 text-[#0E4D28] border-emerald-200'
                              : order.status === 'Pendente'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-red-50 text-red-700 border-red-200'
                          }`}
                        >
                          <option value="Concluído">Concluído</option>
                          <option value="Pendente">Pendente</option>
                          <option value="Cancelado">Cancelado</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setError('');
                            setSuccess('');
                            setDeletingOrder(order);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Excluir
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Single Order Modal */}
      {deletingOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Excluir pedido"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-md rounded-xl bg-white border border-neutral-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
              <h3 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#141715]">
                Excluir pedido {deletingOrder.id}
              </h3>
              <button
                type="button"
                onClick={() => setDeletingOrder(null)}
                aria-label="Fechar"
                className="p-1 text-neutral-500 hover:text-[#141715]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-sm">
              <p className="text-neutral-700 leading-relaxed">
                Deseja excluir o pedido <strong>{deletingOrder.id}</strong> de{' '}
                <strong>{deletingOrder.customerName}</strong> (lucro de{' '}
                <strong>{formatBRLFull(deletingOrder.profit)}</strong>)? Os
                totais do dashboard serão recalculados automaticamente.
              </p>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingOrder(null)}
                  className="h-10 px-4 rounded-md border border-neutral-300 text-sm font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={deletingBusy}
                  onClick={() => void handleDeleteOrder()}
                  className="h-10 px-4 rounded-md bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold"
                >
                  {deletingBusy ? 'Excluindo...' : 'Confirmar exclusão'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Clear All Orders Modal */}
      {confirmClearAll && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Limpar todos os pedidos"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-md rounded-xl bg-white border border-neutral-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
              <h3 className="font-['Plus_Jakarta_Sans'] text-base font-bold text-[#141715]">
                Limpar todos os pedidos
              </h3>
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                aria-label="Fechar"
                className="p-1 text-neutral-500 hover:text-[#141715]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-sm">
              <p className="text-neutral-700 leading-relaxed">
                Isso removerá todos os <strong>{orders.length}</strong> pedidos
                registrados atualmente (incluindo pedidos de demonstração) e
                zerará os cálculos de faturamento e lucro para começar o controle
                real da loja do zero.
              </p>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="h-10 px-4 rounded-md border border-neutral-300 text-sm font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={deletingBusy}
                  onClick={() => void handleClearAllOrders()}
                  className="h-10 px-4 rounded-md bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold"
                >
                  {deletingBusy ? 'Limpando...' : 'Zerar pedidos e lucros'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
