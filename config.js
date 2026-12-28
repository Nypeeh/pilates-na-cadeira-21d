/**
 * Configuração central do funil — Pilates na Cadeira 21D · Protocolo Fibras Profundas
 * Offer ID Max Studio: 1dadd828-be1a-4dae-9d98-b53935a38a18 (PIL21)
 */
window.PNC_CONFIG = {
  offerId: "1dadd828-be1a-4dae-9d98-b53935a38a18",
  offerCode: "PIL21",
  brandName: "Pilates na Cadeira 21D",
  protocolName: "Protocolo Fibras Profundas",

  // Rastreamento Meta Pixel (preencher com o Pixel ID ativo no tráfego pago)
  tracking: {
    metaPixelId: "",
    debug: false,
  },

  // Links reais Cakto + Web App publicado (UTMs e parâmetros da URL atual são anexados automaticamente)
  checkouts: {
    frontUrl: "https://pay.cakto.com.br/8hixx8b",
    backUrl: "https://pay.cakto.com.br/32h6dzm",
    appUrl: "https://nypeeh.github.io/pilates-na-cadeira/",
  },

  // Configuração do Player VSL 9:16 (Tela 39)
  // Delay oficial da VSL: 349s (05:49, no fim de "por apenas 37 reais e 90 centavos.")
  vsl: {
    videoUrl: "./assets/video/pil-vsl-916.mp4",
    embedUrl: "",
    posterUrl: "./assets/video/vsl-poster.webp",
    delaySeconds: 349,
    durationSeconds: 527,
    fakeBarAlpha: 2.0,
  },

  // Preços e ancoragem real (Estúdio R$ 400/mês = R$ 4.800/ano · Front: R$ 37,90 / 1 ano · Back-Redirect: R$ 19,90)
  pricing: {
    studioMonthlyAnchor: 400.0,
    studioYearlyAnchor: 4800.0,
    frontPrice: 37.9,
    backPrice: 19.9,
    accessLabel: "1 ano de acesso",
    guaranteeDays: 30,
  },

  // Capa principal do produto
  coverUrl: "./assets/covers/capa-principal-4x5.webp",

  // Telas reais do Web App publicado (otimizadas em WebP < 60 KB)
  appScreens: [
    {
      src: "./assets/app-screens/01-home-trilha-21d.webp",
      title: "Tela inicial · Trilha 21 Dias",
      caption: "Você abre o app e o treino de 7 minutos do dia já está pronto.",
      alt: "Tela inicial do Web App Pilates na Cadeira 21D mostrando o treino do dia",
    },
    {
      src: "./assets/app-screens/02-treino-0700.webp",
      title: "Movimento ilustrado + 07:00 + voz guiada",
      caption: "Cronômetro de 07:00 grande na tela com instrução falada passo a passo.",
      alt: "Tela de treino do Web App com movimento ilustrado, cronômetro 07:00 e botão de voz guiada",
    },
    {
      src: "./assets/app-screens/05-dores.webp",
      title: "Adaptação para joelho, lombar e ombro",
      caption: "Marque qualquer área sensível e o app adapta o treino com segurança.",
      alt: "Seletor de adaptação articular para joelho, lombar e ombro no Web App",
    },
    {
      src: "./assets/app-screens/06-dia-concluido.webp",
      title: "Dia concluído e progresso salvo",
      caption: "Cada dia concluído fica registrado para você acompanhar sua evolução.",
      alt: "Tela de dia concluído e registro de progresso no Web App",
    },
    {
      src: "./assets/app-screens/03-bonus-anti-inchaco.webp",
      title: "Bônus 1 · Guia Anti-Inchaço no app",
      caption: "Chás e receitas simples direto no aplicativo, sem PDFs soltos.",
      alt: "Tela do Bônus Guia de Chás e Receitas Anti-Inchaço dentro do Web App",
    },
    {
      src: "./assets/app-screens/07-ritual-do-sono.webp",
      title: "Bônus 2 · Ritual do Sono Hormonal",
      caption: "Rotina guiada para desacelerar à noite e descansar melhor.",
      alt: "Tela do Bônus Ritual do Sono Hormonal dentro do Web App",
    },
  ],

  // Destaque "Veja o aplicativo por dentro" (usado na Tela 39 no lugar dos depoimentos enquanto não há clientes reais)
  insideAppScreens: [
    {
      src: "./assets/app-screens/02-treino-0700.webp",
      badge: "07:00 · Voz guiada",
      title: "Movimentos ilustrados com cronômetro",
      caption: "Você aperta o play, ouve a orientação em voz e acompanha cada movimento sentada.",
      alt: "Tela de treino com movimento ilustrado, cronômetro 07:00 e voz guiada",
    },
    {
      src: "./assets/app-screens/05-dores.webp",
      badge: "Impacto zero",
      title: "Versão adaptada para suas dores",
      caption: "Sente o joelho, a lombar ou o ombro? Basta marcar e o app mostra a adaptação.",
      alt: "Tela de seleção de áreas sensíveis joelho, lombar e ombro no Web App",
    },
    {
      src: "./assets/app-screens/06-dia-concluido.webp",
      badge: "Dia a dia",
      title: "Progresso salvo do Dia 1 ao Dia 21",
      caption: "Ao finalizar os 7 minutos, você marca o dia concluído e acompanha sua constância.",
      alt: "Tela de conclusão de treino e progresso no Web App",
    },
  ],

  // Depoimentos REAIS de alunas (NUNCA preencher com depoimentos fictícios ou inventados).
  // Enquanto vazio, a seção de depoimentos é substituída pelo bloco "Veja o aplicativo por dentro".
  testimonials: [],

  // Links legais e suporte por e-mail
  legal: {
    termsUrl: "./legal.html#termos",
    privacyUrl: "./legal.html#privacidade",
    supportEmail: "suporte@pilatesnacadeira21d.com.br",
  },
};
