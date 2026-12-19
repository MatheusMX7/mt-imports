import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronRight,
  CreditCard,
  MapPin,
  MessageCircle,
  Truck,
} from 'lucide-react';
import {
  CATEGORIES,
  PRODUCTS,
  STORE_CONFIG,
  formatBRL,
  getProductById,
  getProductsByCategory,
} from '../data/catalog';
import { AppRoute, CategoryInfo, Product } from '../types';
import { ProductArtwork } from './ProductArtwork';
import { ProductCard } from './ProductCard';
import { Tilt3DCard } from './Tilt3DCard';

interface HomeViewProps {
  categories?: CategoryInfo[];
  products?: Product[];
  onNavigate: (route: AppRoute) => void;
  onQuickAdd: (productId: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  categories = CATEGORIES,
  products = PRODUCTS,
  onNavigate,
  onQuickAdd,
}) => {
  const [heroParallax, setHeroParallax] = useState({ x: 0, y: 0 });

  const visibleProducts = products.filter((p) => p.inStock);
  const offerProducts = visibleProducts.filter((p) => p.isFeaturedOffer).slice(0, 4);
  const newArrivals = visibleProducts.filter((p) => p.isNewArrival).slice(0, 8);

  const heroWatch = getProductById('p-a12', products) || products[0];
  const heroPants = getProductById('p-cj-1', products) || products[1] || products[0];
  const heroHoodie = getProductById('p-sc-1', products) || products[2] || products[0];

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setHeroParallax({ x: nx * 18, y: ny * 14 });
  };

  return (
    <div>
      {/* Luxury 3D Hero Atelier */}
      <section
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={() => setHeroParallax({ x: 0, y: 0 })}
        className="hero-grid-bg text-white overflow-hidden"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-semibold tracking-wider text-[#E5C66E]">
                Estilo Masculino · Entrega e Retirada
              </p>
              <h1
                className="font-['Plus_Jakarta_Sans'] font-bold tracking-tight text-white leading-[1.06] text-[clamp(2.1rem,4.5vw,3.6rem)]"
                style={{ textWrap: 'balance' }}
              >
                Moda importada, pedido direto no WhatsApp
              </h1>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-lg">
                Camisetas, polos, shorts, calças e acessórios selecionados.
                Explore as peças em 3D, monte seu carrinho e a loja confirma tudo
                com você.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3.5 sm:gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate({ view: 'arrivals' })}
                  className="inline-flex items-center gap-2.5 min-h-[46px] pr-5 pl-1.5 py-1.5 rounded-lg bg-white text-[#111512] hover:bg-[#F5F4F0] text-sm font-bold shadow-lg transition-all duration-200 whitespace-nowrap shrink-0"
                >
                  <span className="w-8 h-8 rounded-md bg-[#0E4D28] text-white flex items-center justify-center shrink-0">
                    <ChevronRight className="w-4 h-4 stroke-[2.5]" />
                  </span>
                  Ver coleção
                </button>

                <a
                  href={`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
                    'Olá! Gostaria de falar com a Mateus Imports.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center min-h-[46px] px-5 py-2 rounded-lg border border-white/25 bg-white/5 hover:bg-white/12 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  Falar com a loja
                </a>
              </div>
            </div>

            {/* Interactive 3D Floating Showcase */}
            <div className="lg:col-span-6">
              {/* Mobile/Tablet 3D-Tilt 3-up Showcase */}
              <div className="grid grid-cols-3 gap-3 sm:gap-4 lg:hidden">
                {[heroWatch, heroPants, heroHoodie].map((item) => (
                  <Tilt3DCard
                    key={item.id}
                    maxTilt={12}
                    glareOpacity={0.3}
                    className="rounded-xl"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({ view: 'product', productId: item.id })
                      }
                      className="group relative aspect-[4/4.4] w-full rounded-xl overflow-hidden bg-white/10 p-1.5 border border-white/20 shadow-2xl text-left backdrop-blur-sm"
                    >
                      <div className="w-full h-full rounded-lg overflow-hidden">
                        <ProductArtwork product={item} compact />
                      </div>
                      <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded bg-[#092E18]/90 text-white text-[11px] font-bold tabular-nums border border-white/15">
                        {formatBRL(item.price)}
                      </span>
                    </button>
                  </Tilt3DCard>
                ))}
              </div>

              {/* Desktop Multi-Depth 3D Parallax Stage */}
              <div
                className="hidden lg:block relative h-[360px] [perspective:1200px]"
                style={{
                  transform: `rotateX(${(-heroParallax.y * 0.35).toFixed(
                    2
                  )}deg) rotateY(${(heroParallax.x * 0.35).toFixed(2)}deg)`,
                  transition: 'transform 200ms ease-out',
                }}
              >
                {/* Ambient gold glow behind center watch */}
                <div
                  aria-hidden="true"
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-[#C8A23C]/18 blur-3xl pointer-events-none"
                />

                {/* Back Left: Hoodie */}
                <div
                  className="absolute left-2 top-12 w-[205px] h-[230px] animate-[heroOrbitA_7s_ease-in-out_infinite]"
                  style={{
                    transform: `translate3d(${-heroParallax.x * 0.5}px, ${
                      -heroParallax.y * 0.5
                    }px, 20px)`,
                  }}
                >
                  <Tilt3DCard
                    maxTilt={14}
                    glareOpacity={0.32}
                    className="w-full h-full rounded-xl"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({ view: 'product', productId: heroHoodie.id })
                      }
                      className="w-full h-full rounded-xl overflow-hidden bg-white/95 p-2 shadow-[0_24px_50px_rgba(0,0,0,0.45)] border border-white/40 text-left relative"
                    >
                      <div className="w-full h-full rounded-lg overflow-hidden">
                        <ProductArtwork product={heroHoodie} />
                      </div>
                      <span
                        style={{ transform: 'translateZ(24px)' }}
                        className="absolute bottom-4 left-4 px-2.5 py-1 rounded bg-[#092E18] text-white text-xs font-bold tabular-nums shadow-lg"
                      >
                        {formatBRL(heroHoodie.price)}
                      </span>
                    </button>
                  </Tilt3DCard>
                </div>

                {/* Front Center: Luxury Watch */}
                <div
                  className="absolute left-[185px] top-1 z-20 w-[230px] h-[260px] animate-[heroOrbitB_6s_ease-in-out_infinite]"
                  style={{
                    transform: `translate3d(${heroParallax.x * 0.9}px, ${
                      heroParallax.y * 0.9
                    }px, 60px)`,
                  }}
                >
                  <Tilt3DCard
                    maxTilt={16}
                    glareOpacity={0.38}
                    className="w-full h-full rounded-xl"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({ view: 'product', productId: heroWatch.id })
                      }
                      className="w-full h-full rounded-xl overflow-hidden bg-[#111613] p-2 shadow-[0_32px_65px_rgba(0,0,0,0.6)] border border-[#C8A23C]/45 text-left relative"
                    >
                      <div className="w-full h-full rounded-lg overflow-hidden">
                        <ProductArtwork product={heroWatch} />
                      </div>
                      <div
                        style={{ transform: 'translateZ(28px)' }}
                        className="absolute bottom-4 left-4 right-4 flex items-center justify-between"
                      >
                        <span className="px-2.5 py-1 rounded bg-[#C8A23C] text-[#111512] text-xs font-bold tabular-nums shadow-lg">
                          {formatBRL(heroWatch.price)}
                        </span>
                        <span className="text-[11px] font-medium text-white/90 bg-black/55 backdrop-blur-sm px-2 py-0.5 rounded">
                          {heroWatch.name}
                        </span>
                      </div>
                    </button>
                  </Tilt3DCard>
                </div>

                {/* Right: Tailored Trousers */}
                <div
                  className="absolute right-0 top-16 z-10 w-[205px] h-[230px] animate-[heroOrbitC_8s_ease-in-out_infinite]"
                  style={{
                    transform: `translate3d(${heroParallax.x * 0.4}px, ${
                      heroParallax.y * 0.4
                    }px, 35px)`,
                  }}
                >
                  <Tilt3DCard
                    maxTilt={14}
                    glareOpacity={0.32}
                    className="w-full h-full rounded-xl"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({ view: 'product', productId: heroPants.id })
                      }
                      className="w-full h-full rounded-xl overflow-hidden bg-white/95 p-2 shadow-[0_24px_50px_rgba(0,0,0,0.45)] border border-white/40 text-left relative"
                    >
                      <div className="w-full h-full rounded-lg overflow-hidden">
                        <ProductArtwork product={heroPants} />
                      </div>
                      <span
                        style={{ transform: 'translateZ(24px)' }}
                        className="absolute bottom-4 left-4 px-2.5 py-1 rounded bg-[#092E18] text-white text-xs font-bold tabular-nums shadow-lg"
                      >
                        {formatBRL(heroPants.price)}
                      </span>
                    </button>
                  </Tilt3DCard>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Service Info Strip */}
      <section className="bg-white border-b border-neutral-200/80">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 sm:py-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#0E4D28]/8 text-[#0E4D28] flex items-center justify-center shrink-0 mt-0.5">
                <MessageCircle className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#141715]">
                  Atendimento no WhatsApp
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5 leading-relaxed">
                  Você finaliza e confirma o pedido direto com a loja.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#0E4D28]/8 text-[#0E4D28] flex items-center justify-center shrink-0 mt-0.5">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#141715]">
                  Retirada na loja
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5 leading-relaxed">
                  {STORE_CONFIG.address}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#0E4D28]/8 text-[#0E4D28] flex items-center justify-center shrink-0 mt-0.5">
                <Truck className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#141715]">Entrega</h2>
                <p className="text-xs text-neutral-500 mt-0.5 leading-relaxed">
                  Motoboy, Correios e transportadora.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#0E4D28]/8 text-[#0E4D28] flex items-center justify-center shrink-0 mt-0.5">
                <CreditCard className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#141715]">
                  Pagamento
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5 leading-relaxed">
                  PIX, cartão de débito, crédito ou dinheiro.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categorias Grid */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="font-['Plus_Jakarta_Sans'] text-xl sm:text-2xl font-bold text-[#141715] tracking-tight">
            Categorias
          </h2>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'all' })}
            className="text-sm font-semibold text-[#0E4D28] hover:underline whitespace-nowrap"
          >
            Ver catálogo completo
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {categories.map((category) => {
            const catProducts = getProductsByCategory(category.id, products);
            const fallbackPreview: Product = {
              ...(products[0] || PRODUCTS[0]),
              name: category.name,
              artwork: category.previewArtwork || 'tshirt',
            };
            const previewProduct =
              getProductById(category.previewProductId, products) ||
              catProducts[0] ||
              fallbackPreview;
            const count = catProducts.length;

            return (
              <Tilt3DCard
                key={category.id}
                maxTilt={7}
                glareOpacity={0.16}
                scaleOnHover={1.015}
                className="rounded-xl"
              >
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({ view: 'category', categoryId: category.id })
                  }
                  className="group w-full flex items-center gap-4 p-2.5 sm:p-3 rounded-xl border border-neutral-200/90 bg-white hover:border-[#0E4D28]/40 hover:shadow-[0_12px_28px_rgba(14,77,40,0.08)] transition-all text-left min-h-[76px]"
                >
                  <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-neutral-200">
                    <ProductArtwork product={previewProduct} compact />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="block text-sm font-semibold text-[#141715] group-hover:text-[#0E4D28] transition-colors truncate">
                      {category.name}
                    </span>
                    <span className="block text-xs text-neutral-400 mt-0.5 tabular-nums">
                      {count} {count === 1 ? 'peça' : 'peças'}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-neutral-300 group-hover:text-[#0E4D28] group-hover:translate-x-0.5 transition-all mr-1 shrink-0" />
                </button>
              </Tilt3DCard>
            );
          })}
        </div>
      </section>

      {/* Em oferta */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 pb-14">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-['Plus_Jakarta_Sans'] text-xl sm:text-2xl font-bold text-[#141715] tracking-tight">
              Em oferta
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
              Peças selecionadas com preço especial por tempo limitado
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'offers' })}
            className="text-sm font-semibold text-[#0E4D28] hover:underline whitespace-nowrap shrink-0 min-h-[40px] flex items-center"
          >
            Ver todos
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {offerProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={(id) => onNavigate({ view: 'product', productId: id })}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      </section>

      {/* Novidades */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 pb-14">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-['Plus_Jakarta_Sans'] text-xl sm:text-2xl font-bold text-[#141715] tracking-tight">
              Novidades
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
              Relógios, acessórios e peças recém-chegadas
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'arrivals' })}
            className="text-sm font-semibold text-[#0E4D28] hover:underline whitespace-nowrap shrink-0 min-h-[40px] flex items-center"
          >
            Ver todos
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {newArrivals.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={(id) => onNavigate({ view: 'product', productId: id })}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      </section>

      {/* Como comprar */}
      <section className="border-t border-neutral-200 bg-[#F7F6F2]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 sm:py-14">
          <h2 className="font-['Plus_Jakarta_Sans'] text-xl sm:text-2xl font-bold text-[#141715] mb-8 tracking-tight">
            Como comprar
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="p-5 sm:p-6 rounded-xl bg-white border border-neutral-200/80 flex items-start gap-4">
              <span className="font-['Plus_Jakarta_Sans'] text-3xl font-extrabold text-[#0E4D28]/25 leading-none tabular-nums">
                01
              </span>
              <div>
                <h3 className="text-base font-bold text-[#141715]">Escolha</h3>
                <p className="text-sm text-neutral-600 mt-1 leading-relaxed">
                  Navegue pelas categorias e adicione as peças ao carrinho.
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-6 rounded-xl bg-white border border-neutral-200/80 flex items-start gap-4">
              <span className="font-['Plus_Jakarta_Sans'] text-3xl font-extrabold text-[#0E4D28]/25 leading-none tabular-nums">
                02
              </span>
              <div>
                <h3 className="text-base font-bold text-[#141715]">Finalize</h3>
                <p className="text-sm text-neutral-600 mt-1 leading-relaxed">
                  Preencha entrega, seus dados e a forma de pagamento.
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-6 rounded-xl bg-white border border-neutral-200/80 flex items-start gap-4">
              <span className="font-['Plus_Jakarta_Sans'] text-3xl font-extrabold text-[#0E4D28]/25 leading-none tabular-nums">
                03
              </span>
              <div>
                <h3 className="text-base font-bold text-[#141715]">Confirme</h3>
                <p className="text-sm text-neutral-600 mt-1 leading-relaxed">
                  Envie o pedido pelo WhatsApp e a loja confirma com você.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom WhatsApp Help Banner */}
      <section className="hero-grid-bg text-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <h2
                className="font-['Plus_Jakarta_Sans'] font-bold text-2xl sm:text-3xl lg:text-4xl leading-tight"
                style={{ textWrap: 'balance' }}
              >
                Dúvida de tamanho, cor ou entrega?
              </h2>
              <p className="text-sm sm:text-base text-white/80">
                Mande uma mensagem e a loja responde rapidamente.
              </p>
              <div className="pt-2">
                <a
                  href={`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
                    'Olá! Tenho uma dúvida sobre tamanhos/produtos da Mateus Imports.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 min-h-[46px] pr-5 pl-1.5 py-1.5 rounded-lg bg-white text-[#111512] hover:bg-[#F5F4F0] text-sm font-bold shadow-lg transition-colors"
                >
                  <span className="w-8 h-8 rounded-md bg-[#0E4D28] text-white flex items-center justify-center shrink-0">
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </span>
                  Chamar no WhatsApp
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4 text-sm border-t lg:border-t-0 lg:border-l border-white/15 pt-6 lg:pt-0 lg:pl-10">
              <div>
                <p className="font-semibold text-white">Endereço</p>
                <p className="text-white/75 mt-0.5">
                  {STORE_CONFIG.address}
                </p>
              </div>
              <div>
                <p className="font-semibold text-white">Instagram</p>
                <p className="text-white/75 mt-0.5">{STORE_CONFIG.instagram}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
