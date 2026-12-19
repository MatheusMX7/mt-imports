import React from 'react';
import { ArrowUpRight, ShoppingBag } from 'lucide-react';
import { formatBRL, formatBRLFull } from '../data/catalog';
import { Product } from '../types';
import { ProductArtwork } from './ProductArtwork';
import { Tilt3DCard } from './Tilt3DCard';

interface ProductCardProps {
  product: Product;
  onSelect: (productId: string) => void;
  onQuickAdd?: (productId: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelect,
  onQuickAdd,
}) => {
  const isOnSale = Boolean(
    product.originalPrice && product.originalPrice > product.price
  );

  return (
    <article className="group flex flex-col">
      <Tilt3DCard
        maxTilt={11}
        glareOpacity={0.28}
        scaleOnHover={1.025}
        className="rounded-xl"
      >
        <div className="relative w-full aspect-[4/4.2] rounded-xl overflow-hidden border border-black/8 bg-[#ECEAE4] shadow-[0_8px_24px_rgba(10,20,14,0.06)] group-hover:shadow-[0_20px_42px_rgba(10,30,18,0.16)] transition-shadow duration-300">
          {/* Clickable Photo Layer */}
          <button
            type="button"
            onClick={() => onSelect(product.id)}
            aria-label={`Ver detalhes de ${product.name}`}
            className="block w-full h-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E4D28]"
          >
            <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.06]">
              <ProductArtwork product={product} />
            </div>
          </button>

          {/* 3D Floating Price Layer (lifts forward in Z space) */}
          <div
            className="pointer-events-none absolute bottom-3 left-3 z-20 flex items-center gap-1.5 transition-transform duration-300 group-hover:translate-y-[-2px]"
            style={{ transform: 'translateZ(28px)' }}
          >
            <span
              className={`px-3 py-1 rounded-md text-xs sm:text-[13px] font-bold tabular-nums shadow-lg backdrop-blur-sm ${
                isOnSale
                  ? 'bg-[#C8A23C] text-[#111512]'
                  : 'bg-[#0B3B1E]/95 text-white border border-white/15'
              }`}
            >
              {isOnSale ? formatBRLFull(product.price) : formatBRL(product.price)}
            </span>
          </div>

          {/* 3D Floating Quick-Add Action */}
          {onQuickAdd && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onQuickAdd(product.id);
              }}
              aria-label={`Adicionar ${product.name} ao carrinho`}
              title="Adicionar ao carrinho"
              style={{ transform: 'translateZ(34px)' }}
              className="absolute bottom-3 right-3 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-md bg-white/95 hover:bg-[#0E4D28] text-[#141715] hover:text-white shadow-lg border border-black/10 flex items-center justify-center opacity-95 sm:opacity-0 sm:translate-y-2 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-200 focus-visible:opacity-100"
            >
              <ShoppingBag className="w-4 h-4" />
            </button>
          )}

          {/* Top-right subtle inspect icon on hover */}
          <span
            aria-hidden="true"
            style={{ transform: 'translateZ(24px)' }}
            className="pointer-events-none absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-black/45 backdrop-blur-md text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          >
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </div>
      </Tilt3DCard>

      {/* Clean Editorial Metadata Below Card */}
      <button
        type="button"
        onClick={() => onSelect(product.id)}
        className="pt-3 px-0.5 text-left flex flex-col gap-0.5 focus-visible:outline-none"
      >
        <h3 className="text-[15px] font-semibold text-[#141715] leading-snug group-hover:text-[#0E4D28] transition-colors line-clamp-1">
          {product.name}
        </h3>
        <div className="flex items-center gap-2 text-xs text-neutral-500 tabular-nums">
          {isOnSale && product.originalPrice ? (
            <>
              <span className="line-through">
                de {formatBRLFull(product.originalPrice)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[#9A781E] font-semibold">Oferta</span>
            </>
          ) : (
            <span>
              {product.categoryLabel}
              {product.size ? ` · Tam. ${product.size}` : ''}
            </span>
          )}
        </div>
      </button>
    </article>
  );
};
