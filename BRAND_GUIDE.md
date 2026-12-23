# Guia de Referência Visual — 3D Kras (`BRAND_GUIDE.md`)

Este documento estabelece a identidade visual oficial da **3D Kras**, garantindo consistência em toda a interface do projeto web.

## 1. Paleta de Cores (Regra 60-30-10)

- **Base (~60%):** `PLA Off-White` (`#F5F4F0`) — Utilizado para fundos, superfícies, cartões e áreas principais.
- **Estrutura (~30%):** `Deep Navy` (`#1A2332`) — Utilizado para títulos, cabeçalho (`header`), rodapé (`footer`), bordas fortes e elementos estruturais.
- **Destaque (~10%):** `Filament Orange` (`#FF5A1F`) — Utilizado para botões primários, CTAs de encomenda, badges e pontos focais de ação.
- **Apoio Técnico:** `Precision Teal` (`#00A896`) — Utilizado para tags de material PLA, indicação de articulação, edições limitadas e destaques técnicos.
- **Texto Secundário:** `Slate Gray` (`#4B5563`) — Utilizado para descrições, medidas, prazos e textos auxiliares.

## 2. Tipografia

- **Títulos / Display:** [`Space Grotesk`](https://fonts.google.com/specimen/SpaceGrotesk) (Pesos 700, 800) | `line-height: 1.05–1.15`. Aplicado a `h1`, `h2`, `h3`.
- **Corpo / UI:** [`Inter`](https://fonts.google.com/specimen/Inter) (Pesos 400, 500, 600) | `line-height: 1.45–1.55`. Aplicado ao `body` e textos corridos (tamanho mínimo em dispositivos móveis: `14px`).
- **Números e Medidas:** Utilizar `font-variant-numeric: tabular-nums;` para preços, dimensões, pesos e especificações numéricas.

## 3. Estilo, Componentes e Espaçamentos

- **Arredondamento (Border Radius):**
  - `--radius-sm: 8px;` — Aplicado a botões, campos de entrada (`inputs`) e tags.
  - `--radius-md: 12px;` / `--radius-lg: 16px;` — Aplicado a cartões de produto (`cards`) e containers em destaque.
- **Divisórias e Bordas:** Linhas finas `1px solid` com baixa opacidade utilizando as cores de estrutura ou apoio.
- **Elevação e Sombras:** Evitar sombras pesadas ou efeitos neon. Manter respiro amplo (`30–40%` de área limpa) em todas as seções.
