/**
 * Dados estruturados e copy oficial acoplada a vsl-e-fechamento-pilates-na-cadeira.md
 * Pilates na Cadeira 21D · Protocolo Fibras Profundas
 */
window.PNC_DATA = {
  totalSteps: 39,

  stepNames: {
    1: "idade",
    2: "boas_vindas",
    3: "objetivo",
    4: "hormonios_cortisol",
    5: "experiencia_pilates",
    6: "diferenciacao_metodo",
    7: "corpo_atual",
    8: "incomodos_diarios",
    9: "regioes_alvo",
    10: "mini_showcase_7min",
    11: "teste_pescoco_ombros",
    12: "teste_pernas_15s",
    13: "teste_levantar_escadas",
    14: "ciencia_fibras_profundas",
    15: "tendencia_peso",
    16: "diagnostico_biotipo",
    17: "gatilho_orgulho",
    18: "areas_dor_protecao",
    19: "ancoragem_estudio",
    20: "ritmo_inicial",
    21: "rotina_atual",
    22: "horario_7_minutos",
    23: "roadmap_8_semanas",
    24: "anti_sofrimento",
    25: "altura",
    26: "peso_atual_imc",
    27: "idade_exata",
    28: "peso_desejado_meta",
    29: "corpo_desejado",
    30: "habitos_alimentares",
    31: "cortisol_pressao_sono",
    32: "energia_hidratacao",
    33: "loading_diagnostico",
    34: "sinais_do_perfil",
    35: "compromisso_hoje",
    36: "loading_protocolo",
    37: "projecao_8_semanas",
    38: "showcase_app",
    39: "vsl_oferta",
  },

  phases: function (step) {
    if (step <= 6) return "Etapa 1 de 6 · Seu momento atual";
    if (step <= 10) return "Etapa 2 de 6 · Sinais e regiões-alvo";
    if (step <= 14) return "Etapa 3 de 6 · Micro-testes na cadeira";
    if (step <= 19) return "Etapa 4 de 6 · Biotipo e proteção articular";
    if (step <= 24) return "Etapa 5 de 6 · Calibração dos 7 minutos";
    return "Etapa 6 de 6 · Sinais do perfil e plano final";
  },

  goals: [
    {
      value: "Secar barriga e desinchar",
      icon: "🔥",
      desc: "Firmar a região abdominal resistente e reduzir o inchaço",
    },
    {
      value: "Aliviar dores no corpo e articulações",
      icon: "🌿",
      desc: "Soltar lombar, joelhos e ombros sem deitar no chão",
    },
    {
      value: "Ganhar firmeza, força e disposição",
      icon: "✨",
      desc: "Recuperar tônus muscular, postura e energia no dia a dia",
    },
  ],

  experiences: [
    {
      value: "Nunca pratiquei, mas tenho vontade",
      icon: "🌱",
      desc: "Quero começar do zero com treinos ilustrados com voz guiada",
    },
    {
      value: "Já fiz Pilates em estúdio, mas parei",
      icon: "🏛️",
      desc: "Gostava dos benefícios, mas pesava no tempo ou no bolso",
    },
    {
      value: "Sim, já experimentei em casa",
      icon: "🪑",
      desc: "Quero uma sequência organizada de 21 dias com foco real",
    },
  ],

  bodyTypes: [
    {
      value: "Magra, mas sem firmeza",
      icon: "🪶",
      desc: "Peso mais baixo, mas sinto flacidez e perda de tônus",
    },
    {
      value: "Falsa magra (barriga saliente)",
      icon: "🎯",
      desc: "Braços e pernas normais, mas a barriga insiste em sobressair",
    },
    {
      value: "Acima do peso / inchada",
      icon: "💧",
      desc: "Retenção frequente, cintura endurecida e dificuldade para secar",
    },
  ],

  // Sinais hormonais/cortisol marcados exclusivamente nos 4 sintomas compatíveis (barriga estufada, irritabilidade/estresse, calorão, sono)
  complaints: [
    { value: "Barriga inchada e flacidez na cintura", icon: "🌀", hormonalSignal: true },
    { value: "Dores no corpo, joelhos ou lombar", icon: "🦴", hormonalSignal: false },
    { value: "Cansaço constante e falta de disposição", icon: "🔋", hormonalSignal: false },
    { value: "Irritabilidade, estresse e mente acelerada", icon: "🧠", hormonalSignal: true },
    { value: "Calorão ou ondas de calor", icon: "🌡️", hormonalSignal: true },
    { value: "Sono leve ou acordar cansada", icon: "🌙", hormonalSignal: true },
    { value: "Quero apenas prevenir e cuidar da saúde", icon: "🌟", hormonalSignal: false },
  ],

  bodyRegions: [
    { value: "Barriga e Pochete", icon: "🎯", tag: "Foco #1 em fibras profundas" },
    { value: "Glúteos e Coxas", icon: "🍑", tag: "Firmeza e sustentação" },
    { value: "Braços e Flacidez", icon: "💪", tag: "Tônus sem pesos pesados" },
    { value: "Costas e Postura", icon: "🪷", tag: "Alívio cervical e lombar" },
  ],

  weightChanges: [
    {
      value: "Engordo fácil, principalmente na barriga",
      biotype: "Endomorfo",
      icon: "🔒",
      desc: "Basta relaxar um pouco que a cintura já aperta",
    },
    {
      value: "Meu peso vive no efeito sanfona",
      biotype: "Mesomorfo",
      icon: "🔄",
      desc: "Emagreço por um tempo, mas logo volta tudo",
    },
    {
      value: "Sou mais leve, mas perco firmeza e tônus",
      biotype: "Ectomorfo",
      icon: "🪶",
      desc: "Sinto músculos mais fracos e pele menos firme",
    },
  ],

  biotypeCopy: {
    Endomorfo: {
      badge: "Perfil Endomorfo · Tendência à retenção abdominal",
      headline: "Não é falta de força de vontade — é biologia.",
      text: "Seu organismo favorece o acúmulo de gordura na barriga sempre que os hormônios oscilam e o cortisol sobe. É por isso que dietas extremas e treinos pesados cansam você sem destravar a cintura. Com 7 minutos por dia na cadeira, você acorda suas fibras profundas sem impacto e sem disparar cortisol.",
    },
    Mesomorfo: {
      badge: "Perfil Mesomorfo · Alta resposta ao estímulo certo",
      headline: "Seu corpo responde rápido quando o estímulo cabe na rotina.",
      text: "O seu obstáculo não é falta de capacidade — é tentar manter treinos longos e pesados que castigam suas articulações. Com 7 minutos diários sentada ou apoiada na cadeira, você mantém o ritmo todos os dias e sai do efeito sanfona.",
    },
    Ectomorfo: {
      badge: "Perfil Ectomorfo · Foco em tônus profundo",
      headline: "Firmeza real sem precisar carregar peso.",
      text: "Mesmo com o peso mais leve, após os 35–40 anos a perda de tônus nas fibras profundas gera flacidez abdominal, postura cansada e desconforto lombar. A ativação guiada na cadeira devolve firmeza e sustentação com impacto zero.",
    },
  },

  prideOptions: [
    { value: "Menos de 1 ano atrás", icon: "🌤️" },
    { value: "Entre 1 e 3 anos atrás", icon: "🕰️" },
    { value: "Mais de 3 anos atrás", icon: "💭" },
    { value: "Sinceramente, nem lembro", icon: "🤍" },
  ],

  painAreas: [
    { value: "Joelhos", icon: "🦵" },
    { value: "Lombar", icon: "🔻" },
    { value: "Ombros e Costas", icon: "🪽" },
    { value: "Pescoço / Cervical", icon: "🧘‍♀️" },
    { value: "Nenhuma dor", icon: "✅", exclusive: true },
  ],

  startPaces: [
    { value: "Bem suave e acolhedor", label: "Suave e Progressivo", icon: "🌿", desc: "Começar devagar, respeitando meu fôlego atual" },
    { value: "Ritmo moderado", label: "Moderado Equilibrado", icon: "⚖️", desc: "Desafiador na medida certa sem me deixar exausta" },
    { value: "Mais ativo", label: "Ativo e Focado", icon: "🔥", desc: "Quero sentir as fibras profundas trabalhando desde o Dia 1" },
    { value: "Seguir a trilha guiada do Dia 1 ao 21", label: "Trilha Guiada 21D", icon: "🎯", desc: "Seguir no meu ritmo e ativar adaptações no app quando precisar" },
  ],

  dailyRoutines: [
    { value: "Totalmente sedentária", short: "sua rotina sem exercícios", icon: "🛋️" },
    { value: "Caminhadas ocasionais", short: "sua rotina de caminhadas leves", icon: "👟" },
    { value: "Treino às vezes em casa/academia", short: "sua rotina de treinos ocasionais", icon: "🏡" },
    { value: "Já sou bem ativa", short: "sua rotina ativa", icon: "⚡" },
  ],

  // Coerência 100% com a VSL (pendência 6): foco fixo em 7 minutos/dia, escolhendo o melhor HORÁRIO!
  preferredSlots: [
    { value: "Manhã (logo ao acordar)", short: "pela manhã", icon: "🌅", desc: "7 minutos para acordar o corpo e começar leve" },
    { value: "Tarde (pausa de energia)", short: "à tarde", icon: "☀️", desc: "7 minutos para soltar a postura e renovar o ânimo" },
    { value: "Noite (antes de relaxar)", short: "à noite", icon: "🌙", desc: "7 minutos para baixar o cortisol e dormir melhor" },
    { value: "Horário flexível", short: "no horário que ficar melhor", icon: "⏱️", desc: "Faço os 7 minutos no momento livre do meu dia" },
  ],

  idealBodies: [
    { value: "Mais leve e desinchada", icon: "🍃", desc: "Sentir a roupa fechando folgada e menos retenção" },
    { value: "Firme e definida", icon: "✨", desc: "Barriga mais firme, braços e pernas tonificados" },
    { value: "Com curvas harmoniosas", icon: "🌸", desc: "Cintura desenhada com postura elegante" },
    { value: "Forte, ágil e sem dores", icon: "💚", desc: "Liberdade para subir escadas e aproveitar o dia" },
  ],

  eatingHabits: [
    { value: "Equilibrada na maior parte", short: "Equilibrada", icon: "🥗" },
    { value: "Belisco doces ou pães por estresse", short: "Beliscos por estresse", icon: "🍫" },
    { value: "Corrida, como o que dá tempo", short: "Rotina corrida", icon: "⏱️" },
    { value: "Fico horas sem comer e exagero à noite", short: "Exagero noturno", icon: "🌙" },
  ],

  energyWaterOptions: [
    {
      value: "Exausta e bebo pouca água",
      energyLabel: "Baixa / Exaustão",
      waterLabel: "Abaixo do ideal",
      icon: "🪫",
      desc: "Sinto cansaço constante e acabo esquecendo de beber água",
    },
    {
      value: "Energia oscila muito durante o dia",
      energyLabel: "Oscilante",
      waterLabel: "Moderada",
      icon: "〰️",
      desc: "Acordo bem, mas depois do almoço a bateria acaba",
    },
    {
      value: "Boa energia, mas travo à noite",
      energyLabel: "Regular",
      waterLabel: "Boa quantidade",
      icon: "🌤️",
      desc: "Bebo água direitinho, porém chego esgotada no fim do dia",
    },
    {
      value: "Tenho boa disposição e hidratação",
      energyLabel: "Alta",
      waterLabel: "Excelente",
      icon: "⚡",
      desc: "Quero potencializar minha firmeza e sustentação profunda",
    },
  ],

  // Copy exata da Seção 3.5 (Stack dos 3 Bônus — separados dos Order Bumps)
  bonuses: [
    {
      img: "./assets/illustrations/bonus-detox.svg",
      badge: "🎁 BÔNUS 1 · INCLUSO HOJE",
      title: "Guia de Chás & Receitas Anti-Inchaço",
      desc: "Ideias simples para ajudar o corpo a desinchar no dia a dia, com ingredientes fáceis de encontrar.",
    },
    {
      img: "./assets/illustrations/bonus-sono.svg",
      badge: "🎁 BÔNUS 2 · INCLUSO HOJE",
      title: "Ritual do Sono Hormonal & Anti-Cortisol",
      desc: "Uma rotina curta para desacelerar antes de dormir, acalmar a mente e favorecer o descanso.",
    },
    {
      img: "./assets/illustrations/bonus-express.svg",
      badge: "🎁 BÔNUS 3 · INCLUSO HOJE",
      title: "Treino Express de 5 Minutos",
      desc: "Para o dia corrido não virar desculpa — mantenha sua sequência ativa em 5 minutos sentada.",
    },
  ],

  // Copy literal das 8 Perguntas Frequentes da Seção 3.9 de vsl-e-fechamento-pilates-na-cadeira.md
  faqs: [
    {
      q: "1. Tenho dor no joelho e na lombar. Consigo fazer sem deitar no chão?",
      a: "Sim. Os movimentos são feitos sentada ou apoiada na cadeira, e há versões adaptadas. Se você tem uma lesão ou está em tratamento, mostre o programa ao seu médico antes de começar.",
    },
    {
      q: "2. Tenho mais de 60 anos e nunca fiz Pilates. Serve para mim?",
      a: "Serve. O Dia 1 começa do zero, com movimentos lentos e guiados. Você só precisa de uma cadeira firme, sem rodinhas.",
    },
    {
      q: "3. Já caminho e cuido da comida, e a barriga não sai. Por que aqui seria diferente?",
      a: "A caminhada faz bem, mas trabalha pouco a camada profunda da barriga. Os movimentos na cadeira focam justamente nela. Você pode continuar caminhando.",
    },
    {
      q: "4. Não entendo de celular e quase não tenho tempo. Vou conseguir?",
      a: "Se você abre um e-mail no celular, você abre o app: toque no link, aperte o play e acompanhe os movimentos ilustrados com voz guiada e cronômetro de 07:00. No dia mais corrido, use o Treino Express de 5 minutos.",
    },
    {
      q: "5. Como e quando eu recebo?",
      a: "Assim que o pagamento é confirmado pela Cakto, o link de acesso chega no e-mail que você usou na compra. No Pix, isso costuma levar poucos instantes. Não achou? Olhe a caixa de spam ou promoções ou chame o suporte por e-mail.",
    },
    {
      q: "6. O Pix é seguro? Vão me cobrar todo mês?",
      a: "O pagamento é processado pela Cakto. São R$ 37,90 uma única vez, sem mensalidade e sem renovação automática. O acesso vale por 1 ano.",
    },
    {
      q: "7. Em 21 dias dá para ver resultado de verdade?",
      a: "O foco dos 21 dias é barriga mais firme, postura melhor e mais disposição. A mudança na balança varia de mulher para mulher e depende também da alimentação e do sono.",
    },
    {
      q: "8. E se eu não gostar?",
      a: "Mande 1 e-mail para o nosso suporte em até 30 dias após a compra e devolvemos 100% do valor pago, sem burocracia.",
    },
  ],
};
