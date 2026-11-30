"use client";

import ClothingRailHero from "@/components/ui/product-rail-gallery";
import type { RailGarment } from "@/components/ui/product-rail-gallery";

// Peças do catálogo da Mateus Imports (nomes e preços reais do catálogo importado).
// Sem "image", o componente desenha a peça em ilustração (kind + color).
// Para usar a foto real, informe image/backImage/sideImage com PNGs recortados (fundo transparente, tela 200 × 310).
export const MATEUS_RAIL_ITEMS: RailGarment[] = [
  { id: "polo-tommy", name: "Gola Polo - Tommy", kind: "tee", color: "#16233f", tag: "R$ 148", description: "Camiseta gola polo. Escolha o tamanho na página do produto.", details: ["Gola polo", "Camisetas P, M, G e GG"] },
  { id: "oversized-amiri", name: "Oversized Amiri", kind: "tee", color: "#EFEBE2", tag: "R$ 99", description: "Camiseta oversized em oferta.", details: ["Oversized", "Em oferta"] },
  { id: "tshirt-diesel", name: "T-Shirt Diesel", kind: "tee", color: "#f4f4f2", tag: "R$ 74", description: "Camiseta com estampa Diesel.", details: ["Camisetas G e GG"] },
  { id: "tshirt-dior", name: "T-Shirt Dior", kind: "tee", color: "#101214", tag: "R$ 127", description: "Camiseta preta.", details: ["Camisetas M e GG"] },
  { id: "moletom", name: "Moletom importado", kind: "hoodie", color: "#e9e9e6", tag: "R$ 225", description: "Moletom importado com capuz.", details: ["Suéter/Casaco", "4 opções"] },
  { id: "tshirt-polo", name: "T-Shirt Polo", kind: "tee", color: "#185B37", tag: "R$ 85", description: "Camiseta verde.", details: ["Camisetas G e GG"] },
];

export default function ClothingRailDemo({ autoplay = true }: { autoplay?: boolean }) {
  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-background text-foreground">
      <ClothingRailHero
        items={MATEUS_RAIL_ITEMS}
        hanger="wood"
        eyebrow="Mateus Imports · Coleção"
        heading="Passe pela arara e escolha a sua peça."
        caption="Passe o mouse (ou toque) em uma peça para virá-la. Clique para ver os detalhes."
        autoplay={autoplay}
        action={
          <a href="#produtos" className="rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background shadow-sm outline-none transition-[transform,box-shadow] hover:-translate-y-px hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none">
            Ver todos os produtos
          </a>
        }
      />
    </div>
  );
}
