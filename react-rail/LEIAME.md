# Arara de roupas (React) — arquivos prontos

Estes arquivos são para um projeto **React/Next.js com Tailwind, TypeScript e shadcn**. O servidor FastAPI desta pasta **não** usa eles; a loja atual (`static/index.html`) continua igual.

Para usar:
1. Crie o projeto: `npx create-next-app@latest mateus-web --typescript --tailwind --eslint --app` e depois `npx shadcn@latest init`.
2. Copie `components/ui/product-rail-gallery.tsx` para `components/ui/` do projeto novo (ou `src/components/ui/` se ele usar `src/`).
3. Copie `components/clothing-rail-demo.tsx` para `components/` e importe na página: `import ClothingRailDemo from "@/components/clothing-rail-demo"`.

Para usar fotos reais, o componente precisa de PNGs recortados (fundo transparente, tela 200 × 310). Sem fotos, ele desenha as peças em ilustração.
