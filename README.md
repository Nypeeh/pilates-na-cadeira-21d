# Pilates na Cadeira 21D · Funil Interativo (`PIL21`)

Aplicação web estática ultraleve (HTML/CSS/JS vanilla, zero dependências externas, fontes `.woff2` locais e Tela 1 pré-renderizada no `index.html`) para o funil completo da oferta **Pilates na Cadeira 21D · Protocolo Fibras Profundas** (`1dadd828-be1a-4dae-9d98-b53935a38a18`).

## Estrutura de Arquivos
- `index.html` — Tela 1 pré-renderizada com Teste A/B 50/50 (`?t1=a` lista vertical / `?t1=b` grade 2×2) e zero preço.
- `styles.css` — Design system unificado (`#FAF7F4`, `#2F5D50`, `#D96B52`, `#EFE7DE`, `#1F2933`, verde conversão `#1B874B`), mobile-first (`375px–390px`) e micro-animações em CSS puro.
- `config.js` — **Arquivo único de integração** (Pixel Meta, URLs Cakto, URL da VSL, prints reais do Web App e depoimentos reais).
- `tracking.js` — Meta Pixel + preservação integral de UTMs em todos os links de checkout + preparo de `?volta=checkout`.
- `quiz-data.js` & `app.js` — Jornada completa de **39 telas** (3 micro-testes na cadeira, biotipo dinâmico, ancoragem Estúdio R$ 400/mês vs Cadeira 7 min/dia, Tela 22 focada 100% em 7 min/dia por horário preferido, réguas biométricas com IMC ao vivo, loading duplo, painel "Sinais identificados no seu perfil", gráfico SVG 8 semanas, Showcase do App, Tela 39 com player VSL 9:16 + barra falsa acelerada + delay oficial `309s` + oferta pós-delay acoplada à copy oficial sem cronômetro/vagas falsos).
- `presente/index.html` & `presente/presente.js` — Back-redirect gamificado (`/presente`), armado via `popstate` **somente após a liberação da oferta principal (pós-delay 309s)** + `?volta=checkout` (3 botões + suporte WhatsApp → caixa 3D sálvia com laço coral → confetes → R$ 37,90 para **R$ 19,90** + 3 dúvidas rápidas).
- `assets/photos/` — 6 fotografias editoriais otimizadas em WebP (< 45 KB cada): Hero Tela 1A (`hero-chair-vertical.webp`), grade 2×2 Tela 1B (`age-30-39.webp`, `age-40-49.webp`, `age-50-59.webp`, `age-60-plus.webp`) e Antes/Depois 50/50 unificado (`before-after-50-50.webp`).
- `legal.html` — Termos de Uso e Política de Privacidade (LGPD).
- `server.js`, `package.json`, `vercel.json` — Prontos para deploy imediato no Railway, Vercel ou qualquer servidor estático.

## Atalhos de Auditoria e QA
- `/?t1=a` ou `/?t1=b` — Força Versão A ou Versão B da Tela 1.
- `/?step=39` — Vai direto para a Tela 39 com a oferta bloqueada pelo delay de 309s.
- `/?step=39&revelar=1` — Libera imediatamente o bloco completo da oferta para inspeção.
- `/?step=39&revelar=festa` — Dispara a animação de liberação com confetes e botão flutuante em 1,2s.
- `/presente/` — Abre o back-redirect com a caixa 3D fechada.
- `/presente/?volta=checkout` — Abre o fluxo de retorno do checkout (3 botões).

## Checklist do que falta apenas plugar em `config.js`
1. `vsl.videoUrl` ou `vsl.embedUrl`: URL do MP4/HLS ou player embed final da VSL 9:16.
2. `appScreens`: caminhos dos prints reais do Web App (quando prontos em `Shared/pilates-na-cadeira-21d/assets/app-screens/`).
3. `checkouts.frontUrl`, `checkouts.backUrl` e `checkouts.appUrl`: URLs definitivas da Cakto (Front R$ 37,90 · Acesso 1 Ano, Back R$ 19,90 e Web App).
4. `tracking.metaPixelId`: Pixel Meta da conta de anúncios.
5. `testimonials`: somente preencher quando houver relatos reais de clientes (enquanto vazio, a seção permanece oculta).
