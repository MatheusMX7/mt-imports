import React from 'react';
import { CATEGORIES, STORE_CONFIG } from '../data/catalog';
import { AppRoute, CategoryInfo } from '../types';
import { BrandMark } from './BrandLogo';

interface FooterProps {
  categories?: CategoryInfo[];
  onNavigate: (route: AppRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({
  categories = CATEGORIES,
  onNavigate,
}) => {
  const footerCategories = categories.slice(0, 6);

  return (
    <footer className="bg-[#0A3B1E] text-white border-t border-white/10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: Brand */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => onNavigate({ view: 'home' })}
              className="flex items-center gap-2.5 text-left"
            >
              <span className="w-7 h-7 rounded bg-white flex items-center justify-center shrink-0">
                <BrandMark className="w-4 h-4" inverted />
              </span>
              <span className="font-['Plus_Jakarta_Sans'] font-bold text-base tracking-tight">
                {STORE_CONFIG.brandName}
              </span>
            </button>
            <p className="text-sm text-white/75 leading-relaxed max-w-xs">
              Moda importada com atendimento direto pelo WhatsApp.
            </p>
          </div>

          {/* Column 2: Contato */}
          <div className="space-y-2.5">
            <h4 className="text-sm font-semibold text-white">Contato</h4>
            <ul className="space-y-1.5 text-sm text-white/75">
              <li>
                <a
                  href={`https://wa.me/${STORE_CONFIG.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors tabular-nums"
                >
                  WhatsApp {STORE_CONFIG.whatsappDisplay}
                </a>
              </li>
              <li>{STORE_CONFIG.instagram}</li>
              <li>{STORE_CONFIG.shortAddress}</li>
            </ul>
          </div>

          {/* Column 3: Categorias */}
          <div className="space-y-2.5">
            <h4 className="text-sm font-semibold text-white">Categorias</h4>
            <ul className="space-y-1.5 text-sm text-white/75">
              {footerCategories.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({ view: 'category', categoryId: cat.id })
                    }
                    className="hover:text-white transition-colors text-left"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Pagamento e entrega */}
          <div className="space-y-2.5">
            <h4 className="text-sm font-semibold text-white">
              Pagamento e entrega
            </h4>
            <ul className="space-y-1.5 text-sm text-white/75 leading-relaxed">
              <li>PIX, cartão e dinheiro</li>
              <li>Retirada na loja, Motoboy, Correios e transportadora</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/60">
          <p>&copy; 2026 Mateus Imports</p>
          <div className="flex items-center gap-4">
            <span>{STORE_CONFIG.address}</span>
            <button
              type="button"
              onClick={() => onNavigate({ view: 'admin' })}
              className="text-white/75 hover:text-white underline transition-colors"
            >
              Área Admin
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
