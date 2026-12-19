import React, { useState } from 'react';
import {
  ArrowLeft,
  Box,
  Check,
  ChevronDown,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  PRODUCTS,
  STORE_CONFIG,
  formatBRLFull,
  getProductById,
} from '../data/catalog';
import { AppRoute } from '../types';
import { ProductArtwork } from './ProductArtwork';
import { ProductCard } from './ProductCard';
import { Tilt3DCard } from './Tilt3DCard';

interface ProductDetailViewProps {
  productId: string;
  onAddToCart: (productId: string, quantity: number) => void;
  onNavigate: (route: AppRoute) => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  productId,
  onAddToCart,
  onNavigate,
}) => {
  const product = getProductById(productId) || PRODUCTS[0];
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string | null>('details');
  const [autoFloat, setAutoFloat] = useState(true);

  const isOnSale = Boolean(
    product.originalPrice && product.originalPrice > product.price
  );

  const related = PRODUCTS.filter(
    (p) => p.categoryId === product.categoryId && p.id !== product.id
  ).slice(0, 4);

  const handleAdd = () => {
    onAddToCart(product.id, quantity);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2400);
  };

  const toggleAccordion = (key: string) => {
    setOpenAccordion((prev) => (prev === key ? null : key));
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <button
        type="button"
        onClick={() => onNavigate({ view: 'home' })}
        className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-neutral-500 hover:text-[#141715] mb-6 min-h-[36px] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar para o início
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Interactive 3D Product Showcase Stage */}
        <div className="lg:col-span-6 space-y-3">
          <div className="relative p-4 sm:p-6 rounded-2xl bg-gradient-to-br from-[#F4F3EF] via-[#EAE8E1] to-[#E3E0D7] border border-black/8">
            <Tilt3DCard
              maxTilt={15}
              glareOpacity={0.3}
              scaleOnHover={1.03}
              autoFloat={autoFloat}
              className="rounded-xl"
            >
              <div className="relative aspect-square w-full rounded-xl overflow-hidden shadow-[0_28px_60px_rgba(12,20,15,0.22)] border border-white/60 bg-[#ECEAE4]">
                <ProductArtwork product={product} />

                {/* Floating 3D Specular Depth Indicator */}
                <div
                  style={{ transform: 'translateZ(26px)' }}
                  className="pointer-events-none absolute top-3.5 left-3.5 px-2.5 py-1 rounded-md bg-black/55 backdrop-blur-md text-white text-[11px] font-medium flex items-center gap-1.5"
                >
                  <Box className="w-3.5 h-3.5 text-[#E5C66E]" />
                  Visualização 3D
                </div>
              </div>
            </Tilt3DCard>

            <div className="mt-4 flex items-center justify-between text-xs text-neutral-500 px-1">
              <span>Passe o cursor ou toque para explorar em perspectiva 3D</span>
              <button
                type="button"
                onClick={() => setAutoFloat((prev) => !prev)}
                className="inline-flex items-center gap-1 font-semibold text-[#0E4D28] hover:underline shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {autoFloat ? 'Pausar flutuação' : 'Ativar 3D'}
              </button>
            </div>
          </div>
        </div>

        {/* Contiguous Purchase Module */}
        <div className="lg:col-span-6 lg:sticky lg:top-32 space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold text-neutral-500">
              {product.categoryLabel}
              {product.size ? ` · Tamanho ${product.size}` : ''}
            </p>
            <h1 className="font-['Plus_Jakarta_Sans'] text-2xl sm:text-3xl lg:text-4xl font-bold text-[#141715] tracking-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 pt-1">
              <span
                className={`inline-flex items-center px-3.5 py-1.5 rounded-md text-lg font-bold tabular-nums shadow-sm ${
                  isOnSale
                    ? 'bg-[#C8A23C] text-[#141715]'
                    : 'bg-[#0E4D28] text-white'
                }`}
              >
                {formatBRLFull(product.price)}
              </span>
              {isOnSale && product.originalPrice && (
                <span className="text-sm text-neutral-500 line-through tabular-nums">
                  de {formatBRLFull(product.originalPrice)}
                </span>
              )}
            </div>
          </div>

          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
            {product.description}
          </p>

          {/* Quantity & Add to Cart */}
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-neutral-600">
                Quantidade
              </span>
              <div className="inline-flex items-center border border-neutral-300 rounded-lg bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Diminuir quantidade"
                  className="w-11 h-11 flex items-center justify-center text-neutral-700 hover:bg-neutral-100 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Aumentar quantidade"
                  className="w-11 h-11 flex items-center justify-center text-neutral-700 hover:bg-neutral-100 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 min-h-[48px] px-6 rounded-lg bg-[#0E4D28] hover:bg-[#0A3A1E] text-white text-sm font-semibold shadow-md transition-colors flex items-center justify-center gap-2"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    Adicionado ao carrinho
                  </>
                ) : (
                  'Adicionar ao carrinho'
                )}
              </button>

              {addedFeedback && (
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'cart' })}
                  className="min-h-[48px] px-5 rounded-lg border border-[#0E4D28] text-[#0E4D28] hover:bg-[#0E4D28]/5 text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Ir para o carrinho
                </button>
              )}
            </div>
          </div>

          {/* 3 Clean Accordions */}
          <div className="border-t border-neutral-200 divide-y divide-neutral-200 pt-1">
            <div>
              <button
                type="button"
                onClick={() => toggleAccordion('details')}
                className="w-full py-4 flex items-center justify-between text-left text-sm font-semibold text-[#141715]"
              >
                <span>Detalhes do produto</span>
                <ChevronDown
                  className={`w-4 h-4 text-neutral-500 transition-transform duration-200 ${
                    openAccordion === 'details' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openAccordion === 'details' && (
                <div className="pb-4 text-sm text-neutral-600 space-y-1.5 leading-relaxed">
                  <p>
                    <strong className="text-[#141715]">Material:</strong>{' '}
                    {product.material}
                  </p>
                  <p>
                    <strong className="text-[#141715]">Modelagem / Medida:</strong>{' '}
                    {product.fit}
                  </p>
                  <p>
                    <strong className="text-[#141715]">Disponibilidade:</strong>{' '}
                    Pronta entrega na loja
                  </p>
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() => toggleAccordion('delivery')}
                className="w-full py-4 flex items-center justify-between text-left text-sm font-semibold text-[#141715]"
              >
                <span>Entrega e retirada</span>
                <ChevronDown
                  className={`w-4 h-4 text-neutral-500 transition-transform duration-200 ${
                    openAccordion === 'delivery' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openAccordion === 'delivery' && (
                <div className="pb-4 text-sm text-neutral-600 space-y-1.5 leading-relaxed">
                  <p>
                    <strong>Retirada na loja:</strong> Sem custo na{' '}
                    {STORE_CONFIG.address}.
                  </p>
                  <p>
                    <strong>Motoboy:</strong> Taxa fixa de R$ 5,00 na cidade.
                  </p>
                  <p>
                    <strong>Correios e Transportadora:</strong> Calculado e
                    confirmado diretamente no WhatsApp.
                  </p>
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() => toggleAccordion('payment')}
                className="w-full py-4 flex items-center justify-between text-left text-sm font-semibold text-[#141715]"
              >
                <span>Pagamento</span>
                <ChevronDown
                  className={`w-4 h-4 text-neutral-500 transition-transform duration-200 ${
                    openAccordion === 'payment' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openAccordion === 'payment' && (
                <div className="pb-4 text-sm text-neutral-600 leading-relaxed">
                  Aceitamos PIX, cartão de crédito, cartão de débito ou dinheiro
                  na retirada/entrega.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Items */}
      {related.length > 0 && (
        <section className="mt-14 pt-10 border-t border-neutral-200">
          <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-[#141715] mb-6">
            Mais em {product.categoryLabel}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onSelect={(id) => onNavigate({ view: 'product', productId: id })}
                onQuickAdd={(id) => onAddToCart(id, 1)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
