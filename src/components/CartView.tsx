import React from 'react';
import { ChevronRight, Minus, Plus, Trash2 } from 'lucide-react';
import { formatBRLFull, getProductById } from '../data/catalog';
import { AppRoute, CartItem } from '../types';
import { ProductArtwork } from './ProductArtwork';

interface CartViewProps {
  items: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onNavigate: (route: AppRoute) => void;
}

export const CartView: React.FC<CartViewProps> = ({
  items,
  onUpdateQuantity,
  onRemoveItem,
  onNavigate,
}) => {
  const populatedItems = items
    .map((item) => {
      const product = getProductById(item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = populatedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  if (populatedItems.length === 0) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16 sm:py-24 min-h-[55vh] flex flex-col items-start justify-center">
        <div className="max-w-md space-y-3">
          <h1 className="font-['Plus_Jakarta_Sans'] text-2xl sm:text-3xl font-bold text-[#141715]">
            Seu carrinho está vazio
          </h1>
          <p className="text-sm sm:text-base text-neutral-500">
            Explore as peças da loja e adicione itens para começar.
          </p>
          <div className="pt-3">
            <button
              type="button"
              onClick={() => onNavigate({ view: 'arrivals' })}
              className="inline-flex items-center gap-2.5 min-h-[44px] pr-5 pl-1.5 py-1.5 rounded-md bg-[#0E4D28] hover:bg-[#0A3A1E] text-white text-sm font-semibold transition-colors"
            >
              <span className="w-8 h-8 rounded bg-[#C8A23C] text-[#141715] flex items-center justify-center shrink-0">
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </span>
              Ver novidades
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-12 min-h-[60vh]">
      <h1 className="font-['Plus_Jakarta_Sans'] text-2xl sm:text-3xl font-bold text-[#141715] mb-8">
        Seu carrinho
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cart Item List */}
        <div className="lg:col-span-8 space-y-3">
          {populatedItems.map(({ product, quantity }) => (
            <div
              key={product.id}
              className="p-3 sm:p-4 rounded-md border border-neutral-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({ view: 'product', productId: product.id })
                  }
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded overflow-hidden shrink-0 border border-neutral-200"
                >
                  <ProductArtwork product={product} compact />
                </button>
                <div className="min-w-0 space-y-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({ view: 'product', productId: product.id })
                    }
                    className="text-sm sm:text-base font-semibold text-[#141715] hover:text-[#0E4D28] text-left truncate block max-w-full"
                  >
                    {product.name}
                  </button>
                  <p className="text-xs text-neutral-500">
                    {product.categoryLabel}
                    {product.size ? ` · Tam. ${product.size}` : ''}
                  </p>
                  <p className="text-xs font-medium text-neutral-600 tabular-nums sm:hidden pt-0.5">
                    {formatBRLFull(product.price)} un.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-neutral-100">
                <span className="hidden sm:inline text-sm font-semibold text-[#141715] tabular-nums">
                  {formatBRLFull(product.price * quantity)}
                </span>

                <div className="inline-flex items-center border border-neutral-300 rounded bg-white">
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                    aria-label="Diminuir quantidade"
                    className="w-9 h-9 flex items-center justify-center text-neutral-700 hover:bg-neutral-100"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-9 text-center text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                    aria-label="Aumentar quantidade"
                    className="w-9 h-9 flex items-center justify-center text-neutral-700 hover:bg-neutral-100"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveItem(product.id)}
                  aria-label={`Remover ${product.name}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-red-600 min-h-[36px] px-1.5 transition-colors"
                >
                  <Trash2 className="w-4 h-4 sm:hidden" />
                  <span>Remover</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-4 lg:sticky lg:top-32 p-5 sm:p-6 rounded-md border border-neutral-200 bg-[#FAFAF8] space-y-4">
          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-neutral-600">Subtotal</span>
              <span className="font-semibold text-[#141715] tabular-nums">
                {formatBRLFull(subtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-neutral-600">Entrega</span>
              <span className="text-xs text-neutral-500">
                definida na finalização
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-neutral-200 flex items-center justify-between">
            <span className="text-base font-bold text-[#141715]">
              Total parcial
            </span>
            <span className="text-lg font-bold text-[#141715] tabular-nums">
              {formatBRLFull(subtotal)}
            </span>
          </div>

          <div className="pt-2 space-y-2.5">
            <button
              type="button"
              onClick={() => onNavigate({ view: 'checkout' })}
              className="w-full min-h-[48px] px-4 rounded-md bg-[#0E4D28] hover:bg-[#0A3A1E] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2.5"
            >
              <span className="w-6 h-6 rounded bg-[#C8A23C] text-[#141715] flex items-center justify-center shrink-0">
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </span>
              Finalizar pedido
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ view: 'home' })}
              className="w-full min-h-[44px] px-4 rounded-md border border-neutral-300 bg-white hover:bg-neutral-50 text-[#141715] text-sm font-medium transition-colors"
            >
              Continuar comprando
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
