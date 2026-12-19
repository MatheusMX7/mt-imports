import React, { useState } from 'react';
import { Package } from 'lucide-react';
import { ArtworkType, Product } from '../types';

interface ProductArtworkProps {
  product: Product;
  className?: string;
  compact?: boolean;
}

const STUDIO_IMAGES: Record<ArtworkType, string> = {
  hoodie: '/src/assets/images/studio_hoodie_streetwear_1796355511764.jpg',
  tshirt: '/src/assets/images/studio_polo_tshirt_1796355513043.jpg',
  oversized: '/src/assets/images/studio_polo_tshirt_1796355513043.jpg',
  polo: '/src/assets/images/studio_polo_tshirt_1796355513043.jpg',
  'short-tactel': '/src/assets/images/studio_shorts_resort_1796355512443.jpg',
  'short-sarja': '/src/assets/images/studio_shorts_resort_1796355512443.jpg',
  'short-linho': '/src/assets/images/studio_shorts_resort_1796355512443.jpg',
  'short-beach': '/src/assets/images/studio_shorts_resort_1796355512443.jpg',
  'pants-tailored': '/src/assets/images/studio_trousers_denim_1796355513466.jpg',
  'pants-jeans': '/src/assets/images/studio_trousers_denim_1796355513466.jpg',
  'pants-jogger': '/src/assets/images/studio_trousers_denim_1796355513466.jpg',
  'watch-hublot': '/src/assets/images/studio_watch_luxury_1796355512064.jpg',
  'watch-invicta': '/src/assets/images/studio_watch_luxury_1796355512064.jpg',
  'watch-diesel': '/src/assets/images/studio_watch_luxury_1796355512064.jpg',
  'bracelet-leather': '/src/assets/images/studio_accessories_leather_1796355513424.jpg',
  'bracelet-beads': '/src/assets/images/studio_accessories_leather_1796355513424.jpg',
  belt: '/src/assets/images/studio_accessories_leather_1796355513424.jpg',
};

const SAFE_UPLOAD_PATH_RE = /^\/uploads\/[a-z0-9_-]+\.(jpg|png|webp|gif)$/;

function isSafeImageUrl(url: string): boolean {
  if (url.startsWith('/src/assets/')) return true;
  if (SAFE_UPLOAD_PATH_RE.test(url)) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function getVisualStyle(product: Product): {
  objectPosition: string;
  filter: string;
  scaleClass: string;
} {
  if (product.customImageUrl && isSafeImageUrl(product.customImageUrl)) {
    return {
      objectPosition: '50% 50%',
      filter: 'contrast(1.02)',
      scaleClass: 'scale-100',
    };
  }

  const hex = product.primaryColor.toLowerCase();

  switch (product.artwork) {
    case 'pants-tailored':
      return {
        objectPosition: '18% 50%',
        filter:
          hex === '#d6c3a5'
            ? 'sepia(0.35) brightness(1.18) contrast(0.95)'
            : hex === '#f4f4f0'
            ? 'brightness(1.32) grayscale(0.6) contrast(0.95)'
            : 'contrast(1.04)',
        scaleClass: 'scale-[1.18]',
      };
    case 'pants-jeans':
      return {
        objectPosition: '82% 50%',
        filter:
          hex === '#4b6b94'
            ? 'brightness(1.14) saturate(1.15)'
            : 'contrast(1.06)',
        scaleClass: 'scale-[1.18]',
      };
    case 'pants-jogger':
      return {
        objectPosition: '22% 55%',
        filter: 'brightness(0.88) contrast(1.1)',
        scaleClass: 'scale-[1.22]',
      };
    case 'belt':
      return {
        objectPosition: '24% 48%',
        filter: 'contrast(1.04)',
        scaleClass: 'scale-[1.15]',
      };
    case 'bracelet-beads':
    case 'bracelet-leather':
      return {
        objectPosition: '84% 56%',
        filter: 'contrast(1.05)',
        scaleClass: 'scale-[1.35]',
      };
    case 'watch-invicta':
      return {
        objectPosition: '50% 50%',
        filter: 'sepia(0.22) saturate(1.35) contrast(1.08)',
        scaleClass: 'scale-[1.06]',
      };
    case 'watch-diesel':
      return {
        objectPosition: '52% 48%',
        filter: 'grayscale(0.25) contrast(1.14) brightness(0.96)',
        scaleClass: 'scale-[1.12]',
      };
    case 'hoodie':
      return {
        objectPosition: '50% 48%',
        filter:
          hex === '#111827'
            ? 'invert(0.88) hue-rotate(180deg) contrast(1.1)'
            : 'contrast(1.03)',
        scaleClass: 'scale-[1.04]',
      };
    case 'polo':
      return {
        objectPosition: '52% 30%',
        filter:
          hex === '#ffffff' || hex === '#f8fafc'
            ? 'brightness(1.08) contrast(1.02)'
            : 'contrast(1.04)',
        scaleClass: 'scale-[1.12]',
      };
    case 'oversized':
      return {
        objectPosition: '50% 62%',
        filter:
          hex === '#141414' || hex === '#18181b'
            ? 'contrast(1.1) brightness(0.94)'
            : 'brightness(1.06)',
        scaleClass: 'scale-[1.16]',
      };
    case 'tshirt':
      return {
        objectPosition: '50% 52%',
        filter:
          hex === '#b91c1c'
            ? 'sepia(0.35) hue-rotate(-38deg) saturate(1.6)'
            : hex === '#d1d5db'
            ? 'brightness(1.1) grayscale(0.4)'
            : 'contrast(1.03)',
        scaleClass: 'scale-[1.06]',
      };
    case 'short-linho':
      return {
        objectPosition: '50% 50%',
        filter:
          hex === '#ea580c'
            ? 'hue-rotate(-110deg) saturate(1.4) brightness(1.04)'
            : hex === '#d6c7b2' || hex === '#785a46'
            ? 'sepia(0.45) contrast(1.02)'
            : 'contrast(1.03)',
        scaleClass: 'scale-[1.04]',
      };
    case 'short-tactel':
      return {
        objectPosition: '50% 50%',
        filter:
          hex === '#18181b'
            ? 'grayscale(0.75) brightness(0.84) contrast(1.15)'
            : hex === '#f97316'
            ? 'hue-rotate(-115deg) saturate(1.5)'
            : 'hue-rotate(85deg) saturate(1.15)',
        scaleClass: 'scale-[1.06]',
      };
    case 'short-sarja':
      return {
        objectPosition: '50% 50%',
        filter: 'grayscale(0.55) brightness(1.08) contrast(1.02)',
        scaleClass: 'scale-[1.06]',
      };
    case 'short-beach':
      return {
        objectPosition: '50% 50%',
        filter: 'hue-rotate(70deg) saturate(1.25) contrast(1.05)',
        scaleClass: 'scale-[1.06]',
      };
    default:
      return {
        objectPosition: '50% 50%',
        filter: 'contrast(1.02)',
        scaleClass: 'scale-100',
      };
  }
}

export const ProductArtwork: React.FC<ProductArtworkProps> = ({
  product,
  className = '',
  compact = false,
}) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const src =
    product.customImageUrl && isSafeImageUrl(product.customImageUrl)
      ? product.customImageUrl
      : STUDIO_IMAGES[product.artwork];
  const imgError = failedSrc === src;
  const { objectPosition, filter, scaleClass } = getVisualStyle(product);

  if (imgError || !src) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F4F3EF] to-[#E6E4DD] text-[#0E4D28] p-3 text-center ${className}`}
      >
        <Package className="w-6 h-6 opacity-60 mb-1" />
        {!compact && (
          <span className="text-xs font-medium text-neutral-600 line-clamp-2">
            {product.name}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[#ECEAE4] ${className}`}
    >
      <img
        key={src}
        src={src}
        alt={product.name}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(src)}
        className={`w-full h-full object-cover transition-transform duration-500 ease-out ${scaleClass}`}
        style={{
          objectPosition,
          filter,
        }}
      />
      {!compact && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/22 via-transparent to-black/5"
        />
      )}
    </div>
  );
};
