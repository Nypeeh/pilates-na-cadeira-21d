/**
 * Motor completo das 39 telas — Pilates na Cadeira 21D · Protocolo Fibras Profundas
 * Copy oficial acoplada a vsl-e-fechamento-pilates-na-cadeira.md
 * Delay 327s (05:27) · Back-redirect (/presente) armado APENAS após liberação da oferta
 */
(function () {
  var CFG = window.PNC_CONFIG || {};
  var DATA = window.PNC_DATA || {};
  var TRACK = window.PNCTrack || {
    track: function () {},
    buildQueryString: function () { return ""; },
    resolvePresentePath: function () { return "./presente/"; },
    goToCheckout: function () {},
  };

  var STATE_KEY = "pnc_quiz_state_v3";
  var STEP_KEY = "pnc_quiz_step_v3";
  var OFFER_KEY = "pnc_oferta_liberada_v3";
  var LEGACY_OFFER_KEY = "pnc_oferta_liberada_v2";

  var appEl = document.getElementById("pnc-app");
  var backBtn = document.getElementById("pnc-back-btn");
  var progressWrap = document.getElementById("pnc-progress-wrap");
  var progressPhase = document.getElementById("pnc-progress-phase");
  var progressPct = document.getElementById("pnc-progress-pct");
  var progressFill = document.getElementById("pnc-progress-fill");

  var activeTimers = [];
  var backRedirectArmed = false;
  var offerUnlockedInSession = false;
  var historyDepth = 0;

  function loadState() {
    var def = {
      ageRange: "",
      goal: "",
      experience: "",
      bodyType: "",
      complaints: [],
      bodyRegions: [],
      testNeck: "",
      testLegs: "",
      testStairs: "",
      weightChange: "",
      biotype: "Endomorfo",
      pride: "",
      painAreas: [],
      startPace: "",
      dailyRoutine: "",
      preferredSlot: "",
      heightCm: 162,
      weightKg: 72,
      exactAge: 46,
      goalWeightKg: null,
      idealBody: "",
      eatingHabit: "",
      energyWater: "",
      energyLabel: "",
      waterLabel: "",
      readiness: "",
    };
    try {
      var raw = sessionStorage.getItem(STATE_KEY);
      if (raw) {
        return Object.assign(def, JSON.parse(raw));
      }
    } catch (_) {}
    return def;
  }

  function saveState() {
    try {
      sessionStorage.setItem(STATE_KEY, JSON.stringify(state));
      sessionStorage.setItem(STEP_KEY, String(currentStep));
    } catch (_) {}
  }

  var state = loadState();
  var currentStep = 1;

  function clearStepTimers() {
    while (activeTimers.length) {
      var item = activeTimers.pop();
      if (item.type === "interval") clearInterval(item.id);
      else if (item.type === "timeout") clearTimeout(item.id);
      else if (item.type === "raf") cancelAnimationFrame(item.id);
      else if (item.type === "listener" && item.target) {
        item.target.removeEventListener(item.ev, item.fn);
      }
    }
  }

  function addTimeout(fn, ms) {
    var id = window.setTimeout(fn, ms);
    activeTimers.push({ type: "timeout", id: id });
    return id;
  }

  function addInterval(fn, ms) {
    var id = window.setInterval(fn, ms);
    activeTimers.push({ type: "interval", id: id });
    return id;
  }

  function addListener(target, ev, fn) {
    target.addEventListener(ev, fn);
    activeTimers.push({ type: "listener", target: target, ev: ev, fn: fn });
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatBRL(num) {
    return Number(num || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function calcBmi(weightKg, heightCm) {
    var h = (Number(heightCm) || 162) / 100;
    return (Number(weightKg) || 72) / (h * h);
  }

  function minSafeGoalWeight(heightCm) {
    var h = (Number(heightCm) || 162) / 100;
    return Math.max(40, Math.ceil(18.5 * h * h));
  }

  function computeSuggestedGoal(weightKg, heightCm) {
    var w = Number(weightKg) || 72;
    var minSafe = minSafeGoalWeight(heightCm);
    var bmi = calcBmi(w, heightCm);
    if (bmi <= 20.5 || w <= minSafe) {
      return Math.max(minSafe, w);
    }
    var conservativeDrop = Math.min(6, Math.max(2, Math.round(w * 0.06)));
    return Math.max(minSafe, w - conservativeDrop);
  }

  function hasNoPainSelected() {
    var pains = state.painAreas || [];
    return (
      !pains.length ||
      (pains.length === 1 && pains[0].toLowerCase().indexOf("nenhuma") !== -1)
    );
  }

  function hasHormonalSignals() {
    var list = state.complaints || [];
    if (!list.length) return false;
    return list.some(function (val) {
      var item = (DATA.complaints || []).find(function (c) { return c.value === val; });
      return !!(item && item.hormonalSignal === true);
    });
  }

  function getBmiInfo(bmi) {
    var val = bmi.toFixed(1).replace(".", ",");
    var pct =
      bmi < 18.5
        ? (bmi / 18.5) * 25
        : bmi < 25
        ? 25 + ((bmi - 18.5) / 6.5) * 25
        : bmi < 30
        ? 50 + ((bmi - 25) / 5) * 25
        : Math.min(98, 75 + ((bmi - 30) / 15) * 25);

    if (bmi < 18.5) {
      return {
        val: val,
        pct: Math.max(4, pct),
        index: 0,
        cls: "is-yellow",
        emoji: "🌿",
        label: "abaixo do ideal",
        alert: "Foco em tônus profundo e firmeza articular",
        detail:
          "Vamos priorizar ativação das fibras profundas, postura e ganho de força funcional com movimentos suaves de 7 minutos na cadeira.",
      };
    }
    if (bmi < 25) {
      return {
        val: val,
        pct: pct,
        index: 1,
        cls: "is-green",
        emoji: "👏",
        label: "dentro da faixa saudável",
        alert: "Ótima base para firmar a cintura e ganhar energia",
        detail:
          "Com 7 minutos diários de ativação profunda na cadeira, vamos focar em barriga mais firme, postura leve e disposição constante.",
      };
    }
    if (bmi < 30) {
      return {
        val: val,
        pct: pct,
        index: 2,
        cls: "is-orange",
        emoji: "💛",
        label: "sobrepeso",
        alert: "Sinal de retenção metabólica — versão adaptada recomendada",
        detail:
          "O peso extra sobrecarrega joelhos e lombar em treinos de impacto. Na cadeira, você ativa as fibras profundas sem machucar as articulações.",
      };
    }
    return {
      val: val,
      pct: pct,
      index: 3,
      cls: "is-red",
      emoji: "🛡️",
      label: "faixa de atenção redobrada",
      alert: "Protocolo 100% adaptado na cadeira com impacto zero",
      detail:
        "No app, você pode ativar versões adaptadas para proteger joelhos, lombar e ombros enquanto desperta suas fibras profundas de forma progressiva, leve e segura em casa.",
    };
  }

  function defaultAgeForRange(range) {
    if (!range) return 46;
    if (range.indexOf("30") !== -1) return 35;
    if (range.indexOf("40") !== -1) return 45;
    if (range.indexOf("50") !== -1) return 54;
    return 63;
  }

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  // REGRA OFICIAL: o back-redirect automático (/presente via popstate) SÓ é armado
  // DEPOIS que a oferta principal de R$ 37,90 foi liberada (pós-delay 309s).
  function armBackRedirectAfterOffer() {
    if (backRedirectArmed || !offerUnlockedInSession) return;
    var qs = new URLSearchParams(window.location.search);
    if (qs.get("preview") === "true") return;

    backRedirectArmed = true;
    try {
      window.history.pushState(
        { pncBackGuard: true, pncStep: 39, pncDepth: historyDepth + 1, offerUnlocked: true },
        "",
        window.location.href
      );
    } catch (_) {}
  }

  // Navegação integrada com o botão Voltar do navegador/celular (Telas 2 a 38)
  // e back-redirect /presente EXCLUSIVAMENTE na Tela 39 após o delay da oferta.
  window.addEventListener("popstate", function (ev) {
    if (currentStep === 39 && offerUnlockedInSession && backRedirectArmed) {
      var utms = TRACK.buildQueryString();
      var dest = TRACK.resolvePresentePath() + (utms ? "?" + utms : "");
      window.location.replace(dest);
      return;
    }

    if (ev.state && typeof ev.state.pncStep === "number") {
      historyDepth = Math.max(0, Number(ev.state.pncDepth) || 0);
      var target = ev.state.pncStep;
      if (target === 33) target = 32;
      if (target === 36) target = 35;
      goToStep(target, { fromPopState: true });
    } else if (currentStep > 1 && currentStep < 39) {
      var fallback = currentStep === 34 ? 32 : currentStep === 37 ? 35 : currentStep - 1;
      goToStep(fallback, { fromPopState: true });
    }
  });

  function updateChrome() {
    var showBack = currentStep > 1 && currentStep < 39 && currentStep !== 33 && currentStep !== 36;
    backBtn.hidden = !showBack;

    var showProg = currentStep >= 2 && currentStep <= 38;
    progressWrap.hidden = !showProg;
    if (showProg) {
      var pct = Math.min(99, Math.max(4, Math.round((currentStep / 38) * 100)));
      progressPhase.textContent = DATA.phases(currentStep);
      progressPct.textContent = pct + "%";
      progressFill.style.width = pct + "%";
    }
  }

  function goToStep(stepNum, opts) {
    var options = opts || {};
    clearStepTimers();
    currentStep = Math.max(1, Math.min(DATA.totalSteps, stepNum));
    saveState();

    if (!options.fromPopState) {
      try {
        if (options.replaceHistory || currentStep === 1 || currentStep === 33 || currentStep === 36) {
          window.history.replaceState(
            { pncStep: currentStep, pncDepth: historyDepth },
            "",
            window.location.href
          );
        } else if (currentStep >= 2 && currentStep <= 39) {
          historyDepth += 1;
          window.history.pushState(
            { pncStep: currentStep, pncDepth: historyDepth },
            "",
            window.location.href
          );
        }
      } catch (_) {}
    }

    updateChrome();
    window.scrollTo({ top: 0, behavior: "instant" });

    TRACK.track("QuizStep", {
      step: currentStep,
      step_name: DATA.stepNames[currentStep] || "step_" + currentStep,
    });

    renderCurrentStep();
  }

  function selectSingleAndNext(field, value, extra) {
    state[field] = value;
    if (extra) Object.assign(state, extra);
    saveState();
    goToStep(currentStep + 1);
  }

  // =========================================================================
  // RENDERIZADORES AUXILIARES
  // =========================================================================

  function renderSingleOptions(items, field) {
    var html = '<div class="pnc-options pnc-stagger">';
    items.forEach(function (item, idx) {
      var val = typeof item === "string" ? item : item.value;
      var icon = item.icon || "✨";
      var desc = item.desc ? '<span class="pnc-opt-desc">' + esc(item.desc) + "</span>" : "";
      var selected = state[field] === val ? " is-selected" : "";
      html +=
        '<button type="button" class="pnc-opt' +
        selected +
        '" data-opt-idx="' +
        idx +
        '">' +
        '<span class="pnc-opt-icon" aria-hidden="true">' +
        icon +
        "</span>" +
        '<span class="pnc-opt-body">' +
        '<span class="pnc-opt-label">' +
        esc(val) +
        "</span>" +
        desc +
        "</span>" +
        '<span class="pnc-opt-check" aria-hidden="true">✓</span>' +
        "</button>";
    });
    html += "</div>";
    return html;
  }

  function bindSingleOptions(items, field, onSelectExtra) {
    var buttons = appEl.querySelectorAll("[data-opt-idx]");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = parseInt(btn.getAttribute("data-opt-idx"), 10);
        var item = items[idx];
        var val = typeof item === "string" ? item : item.value;
        btn.classList.add("is-selected");
        var extra = onSelectExtra ? onSelectExtra(item) : null;
        addTimeout(function () {
          selectSingleAndNext(field, val, extra);
        }, 160);
      });
    });
  }

  // =========================================================================
  // RENDERIZAÇÃO DAS 39 TELAS
  // =========================================================================

  function renderCurrentStep() {
    switch (currentStep) {
      case 1: return renderStep1();
      case 2: return renderStep2Welcome();
      case 3: return renderStep3Goal();
      case 4: return renderStep4Hormones();
      case 5: return renderStep5Experience();
      case 6: return renderStep6MethodDiff();
      case 7: return renderStep7BodyType();
      case 8: return renderStep8Complaints();
      case 9: return renderStep9BodyRegions();
      case 10: return renderStep10MiniShowcase();
      case 11: return renderStep11TestNeck();
      case 12: return renderStep12TestLegs();
      case 13: return renderStep13TestStairs();
      case 14: return renderStep14Science();
      case 15: return renderStep15WeightChange();
      case 16: return renderStep16Biotype();
      case 17: return renderStep17Pride();
      case 18: return renderStep18PainAreas();
      case 19: return renderStep19StudioAnchor();
      case 20: return renderStep20StartPace();
      case 21: return renderStep21DailyRoutine();
      case 22: return renderStep22PreferredSlot();
      case 23: return renderStep23Roadmap8W();
      case 24: return renderStep24NoSuffering();
      case 25: return renderStep25Height();
      case 26: return renderStep26Weight();
      case 27: return renderStep27ExactAge();
      case 28: return renderStep28GoalWeight();
      case 29: return renderStep29IdealBody();
      case 30: return renderStep30EatingHabits();
      case 31: return renderStep31CortisolSleep();
      case 32: return renderStep32EnergyWater();
      case 33: return renderStep33Loading1();
      case 34: return renderStep34ProfileSignals();
      case 35: return renderStep35Readiness();
      case 36: return renderStep36Loading2();
      case 37: return renderStep37WeightProjection();
      case 38: return renderStep38AppShowcase();
      case 39:
      default: return renderStep39VslOffer();
    }
  }

  // TELA 1 (caso usuário clique em Voltar da Tela 2)
  function renderStep1() {
    var variant = document.documentElement.getAttribute("data-t1") || "a";
    var dias = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
    var hoje = dias[new Date().getDay()];

    if (variant === "b") {
      var cards = [
        { val: "30–39 anos", img: "./assets/photos/age-30-39.webp" },
        { val: "40–49 anos", img: "./assets/photos/age-40-49.webp" },
        { val: "50–59 anos", img: "./assets/photos/age-50-59.webp" },
        { val: "60+ anos", img: "./assets/photos/age-60-plus.webp" },
      ];
      appEl.innerHTML =
        '<section class="pnc-step">' +
        '<h1 class="pnc-title">Desafio <span class="hl">Pilates na Cadeira</span> para Mulheres</h1>' +
        '<p class="pnc-sub" style="margin-bottom:10px;">Comece hoje, <strong>' + hoje + '</strong>, em apenas <strong>7 minutos por dia</strong> e sinta seu corpo responder em 2 semanas.</p>' +
        '<div style="text-align:center;"><span class="pnc-badge"><span class="pnc-dot"></span>⏱ Avaliação rápida (2 min) · toque na sua idade 👇</span></div>' +
        '<div class="t1b-grid pnc-stagger">' +
        cards
          .map(function (c) {
            return (
              '<button type="button" class="t1b-card" data-age="' + c.val + '">' +
              '<img src="' + c.img + '" alt="Mulher de ' + c.val + '" width="420" height="560" />' +
              '<span class="t1b-card-foot"><span>' + c.val + '</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="m9 18 6-6-6-6"/></svg></span>' +
              "</button>"
            );
          })
          .join("") +
        "</div>" +
        '<div class="pnc-trust-banner">Avaliação gratuita de 2 min para sua idade e objetivo. No final, o resumo completo do seu perfil.</div>' +
        '<p class="pnc-privacy-note">🔒 Respostas privadas · Responda sozinha e de memória.</p>' +
        "</section>";
    } else {
      var rows = [
        { val: "30–39 anos", label: "🌿 30–39 anos" },
        { val: "40–49 anos", label: "✨ 40–49 anos" },
        { val: "50–59 anos", label: "🌸 50–59 anos" },
        { val: "60+ anos", label: "💛 60+ anos" },
      ];
      appEl.innerHTML =
        '<section class="pnc-step">' +
        '<div style="text-align:center;"><span class="pnc-badge pnc-badge-coral"><span class="pnc-dot"></span>7 min/dia em casa · sem deitar no chão</span></div>' +
        '<h1 class="pnc-title">Pilates na Cadeira para <span class="hl">Destravar a Barriga</span> Depois dos 30</h1>' +
        '<p class="pnc-sub">Avaliação rápida (2 min), respondida sozinha e de memória. Escolha sua idade para iniciar sua avaliação gratuita:</p>' +
        '<div class="t1a-grid">' +
        '<div class="t1a-options pnc-stagger">' +
        rows
          .map(function (r) {
            return (
              '<button type="button" class="t1a-btn" data-age="' + r.val + '"><span>' + r.label + '</span>' +
              '<span class="t1a-chev"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="m9 18 6-6-6-6"/></svg></span></button>'
            );
          })
          .join("") +
        "</div>" +
        '<img src="./assets/photos/hero-chair-vertical.webp" alt="Mulher praticando Pilates na Cadeira em casa" class="t1a-photo" width="480" height="640" />' +
        "</div>" +
        '<div class="pnc-trust-banner">✨ Sem equipamentos, sem impacto nos joelhos · Avaliação gratuita com resumo imediato no final</div>' +
        '<p class="pnc-privacy-note">🔒 Suas respostas são 100% privadas · Você pode responder sentada aí mesmo.</p>' +
        "</section>";
    }

    appEl.querySelectorAll("[data-age]").forEach(function (b) {
      b.addEventListener("click", function () {
        handleFirstAge(b.getAttribute("data-age"));
      });
    });
  }

  // TELA 2 — Boas-vindas
  function renderStep2Welcome() {
    var ageLabel = state.ageRange || "sua faixa etária";
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">🌿 Avaliação para ' + esc(ageLabel) + "</span></div>" +
      '<h1 class="pnc-title">Perfeito! Bem-vinda ao <span class="hl-sage">Pilates na Cadeira 21D</span></h1>' +
      '<p class="pnc-sub">Preparamos uma avaliação rápida de memória para mulheres de <strong>' + esc(ageLabel) + '</strong> que querem firmar e fortalecer o corpo sem impacto.</p>' +
      '<div class="pnc-card pnc-card-sage" style="margin-bottom:16px;">' +
      '<ul class="pnc-list pnc-stagger">' +
      '<li><span class="pnc-list-ico">🪑</span><span><strong>Só uma cadeira comum:</strong> sem academia, sem aparelho e sem deitar no chão.</span></li>' +
      '<li><span class="pnc-list-ico">⏱️</span><span><strong>Apenas 7 minutos por dia:</strong> treinos ilustrados com voz guiada passo a passo para caber na sua rotina.</span></li>' +
      '<li><span class="pnc-list-ico">🔥</span><span><strong>Foco nas fibras profundas:</strong> acorda o Powerhouse sem castigar joelhos nem lombar.</span></li>' +
      "</ul></div>" +
      '<button type="button" class="pnc-btn pnc-btn-primary" id="btn-next">Começar Minha Avaliação →</button>' +
      "</section>";
    document.getElementById("btn-next").addEventListener("click", function () { goToStep(3); });
  }

  // TELA 3 — Objetivo principal
  function renderStep3Goal() {
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">🎯 Pergunta rápida · 1 toque</span></div>' +
      '<h1 class="pnc-title">O que faz mais sentido para o seu corpo <span class="hl">HOJE</span>?</h1>' +
      '<p class="pnc-sub">Escolha sua prioridade número 1 para calibrarmos seu desafio de 21 dias:</p>' +
      renderSingleOptions(DATA.goals, "goal") +
      "</section>";
    bindSingleOptions(DATA.goals, "goal");
  }

  // TELA 4 — Educação: Queda Hormonal + Cortisol -> Fibras Profundas
  function renderStep4Hormones() {
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge pnc-badge-coral">🔬 O que acontece por dentro</span></div>' +
      '<h1 class="pnc-title">Depois dos 35, queda hormonal e cortisol <span class="hl">adormecem suas fibras profundas</span></h1>' +
      '<p class="pnc-sub">A queda no estrogênio e na progesterona favorece o acúmulo de gordura na barriga — e o <strong>cortisol alto</strong> piora essa conta.</p>' +
      '<div class="pnc-card" style="margin-bottom:16px;">' +
      '<p style="margin:0 0 10px;font-size:12.5px;font-weight:800;color:var(--sage);text-transform:uppercase;letter-spacing:0.05em;">Sinais mais comuns após os 35–40 anos:</p>' +
      '<ul class="pnc-list pnc-stagger">' +
      '<li><span class="pnc-list-ico coral">🌀</span><span>Barriga endurecida e flacidez mesmo cuidando da alimentação</span></li>' +
      '<li><span class="pnc-list-ico coral">🌡️</span><span>Calorão, irritabilidade e sono que não descansa</span></li>' +
      '<li><span class="pnc-list-ico coral">🦴</span><span>Dores no joelho, lombar ou ombros ao se movimentar</span></li>' +
      '<li><span class="pnc-list-ico coral">🔋</span><span>Cansaço constante no meio do dia</span></li>' +
      "</ul></div>" +
      '<div class="pnc-card pnc-card-sage" style="margin-bottom:16px;text-align:center;font-size:13.5px;font-weight:700;color:var(--sage-dark);">💚 Não é falta de força de vontade — é biologia. E existe um caminho suave.</div>' +
      '<button type="button" class="pnc-btn pnc-btn-primary" id="btn-next">Quero Entender Meu Perfil →</button>' +
      "</section>";
    document.getElementById("btn-next").addEventListener("click", function () { goToStep(5); });
  }

  // TELA 5 — Experiência
  function renderStep5Experience() {
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">🪑 Sua experiência</span></div>' +
      '<h1 class="pnc-title">Você já experimentou <span class="hl-sage">Pilates na Cadeira</span> em casa?</h1>' +
      '<p class="pnc-sub">O Dia 1 começa do zero — isso só define o ponto de partida da sua primeira semana.</p>' +
      renderSingleOptions(DATA.experiences, "experience") +
      "</section>";
    bindSingleOptions(DATA.experiences, "experience");
  }

  // TELA 6 — Diferenciação
  function renderStep6MethodDiff() {
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">✨ Por que funciona</span></div>' +
      '<h1 class="pnc-title">Pilates na Cadeira <span class="hl">não é</span> um treino comum</h1>' +
      '<p class="pnc-sub">Veja a diferença entre castigar as articulações e acordar suas fibras profundas em 7 minutos:</p>' +
      '<div class="pnc-compare-grid">' +
      '<div class="pnc-compare-col is-bad">' +
      '<span class="pnc-compare-head">Treino comum</span>' +
      '<ul class="pnc-compare-list">' +
      '<li>❌ Trabalha mais a camada de fora</li>' +
      '<li>❌ Castiga joelhos e lombar</li>' +
      '<li>❌ Exige deitar no chão</li>' +
      '<li>❌ Difícil manter constância</li>' +
      "</ul></div>" +
      '<div class="pnc-compare-col is-good">' +
      '<span class="pnc-compare-head">Na Cadeira 7 min</span>' +
      '<ul class="pnc-compare-list">' +
      '<li>✅ Foca nas fibras profundas</li>' +
      '<li>✅ Sem impacto nas articulações</li>' +
      '<li>✅ Sentada ou apoiada na sala</li>' +
      '<li>✅ Apenas 7 minutos por dia</li>' +
      "</ul></div>" +
      "</div>" +
      '<button type="button" class="pnc-btn pnc-btn-primary" id="btn-next">Faz Todo Sentido! Continuar →</button>' +
      "</section>";
    document.getElementById("btn-next").addEventListener("click", function () { goToStep(7); });
  }

  // TELA 7 — Corpo atual
  function renderStep7BodyType() {
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">🪞 Seu momento</span></div>' +
      '<h1 class="pnc-title">Qual opção mais representa seu <span class="hl">corpo hoje</span>?</h1>' +
      '<p class="pnc-sub">Responda de forma sincera — suas respostas são privadas.</p>' +
      renderSingleOptions(DATA.bodyTypes, "bodyType") +
      "</section>";
    bindSingleOptions(DATA.bodyTypes, "bodyType");
  }

  // TELA 8 — Sintomas / incômodos (alinhados aos 5 sintomas da VSL)
  function renderStep8Complaints() {
    var selectedSet = {};
    (state.complaints || []).forEach(function (v) { selectedSet[v] = true; });

    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">💭 Pode marcar várias opções</span></div>' +
      '<h1 class="pnc-title">Quais desses sinais <span class="hl">mais incomodam você</span> hoje?</h1>' +
      '<p class="pnc-sub">Marque tudo o que tem sentido nos últimos meses para calibrarmos seu perfil:</p>' +
      '<div class="pnc-options pnc-stagger" style="margin-bottom:16px;">' +
      DATA.complaints
        .map(function (c, i) {
          var cls = selectedSet[c.value] ? " is-selected" : "";
          return (
            '<button type="button" class="pnc-opt' + cls + '" data-multi="' + i + '">' +
            '<span class="pnc-opt-icon">' + c.icon + "</span>" +
            '<span class="pnc-opt-body"><span class="pnc-opt-label">' + esc(c.value) + "</span></span>" +
            '<span class="pnc-opt-check">✓</span>' +
            "</button>"
          );
        })
        .join("") +
      "</div>" +
      '<button type="button" class="pnc-btn pnc-btn-primary" id="btn-multi-next">Continuar →</button>' +
      "</section>";

    var nextBtn = document.getElementById("btn-multi-next");
    function syncBtn() {
      nextBtn.disabled = Object.keys(selectedSet).length === 0;
    }
    syncBtn();

    appEl.querySelectorAll("[data-multi]").forEach(function (b) {
      b.addEventListener("click", function () {
        var val = DATA.complaints[parseInt(b.getAttribute("data-multi"), 10)].value;
        if (selectedSet[val]) {
          delete selectedSet[val];
          b.classList.remove("is-selected");
        } else {
          selectedSet[val] = true;
          b.classList.add("is-selected");
        }
        syncBtn();
      });
    });

    nextBtn.addEventListener("click", function () {
      state.complaints = Object.keys(selectedSet);
      saveState();
      goToStep(9);
    });
  }

  // TELA 9 — Regiões-alvo
  function renderStep9BodyRegions() {
    var selectedSet = {};
    (state.bodyRegions || []).forEach(function (v) { selectedSet[v] = true; });

    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">🎯 Foco personalizado</span></div>' +
      '<h1 class="pnc-title">Em quais <span class="hl">regiões do corpo</span> você quer ver mudança?</h1>' +
      '<p class="pnc-sub">Toque em quantas regiões desejar para montar o resumo do seu perfil — no app você percorre os 21 dias completos, escolhe seu ritmo e ativa adaptações para joelho, lombar ou ombro.</p>' +
      '<div class="pnc-options-grid pnc-stagger" style="margin-bottom:16px;">' +
      DATA.bodyRegions
        .map(function (r, i) {
          var cls = selectedSet[r.value] ? " is-selected" : "";
          return (
            '<button type="button" class="pnc-region-card' + cls + '" data-reg="' + i + '">' +
            '<span class="pnc-region-check">✓</span>' +
            '<span class="pnc-region-emoji">' + r.icon + "</span>" +
            '<strong style="font-size:14px;color:var(--ink);">' + esc(r.value) + "</strong>" +
            '<span style="font-size:11.5px;color:var(--ink-muted);margin-top:3px;">' + esc(r.tag) + "</span>" +
            "</button>"
          );
        })
        .join("") +
      "</div>" +
      '<button type="button" class="pnc-btn pnc-btn-primary" id="btn-reg-next">Definir Minhas Regiões →</button>' +
      "</section>";

    var nextBtn = document.getElementById("btn-reg-next");
    function syncBtn() {
      nextBtn.disabled = Object.keys(selectedSet).length === 0;
    }
    syncBtn();

    appEl.querySelectorAll("[data-reg]").forEach(function (b) {
      b.addEventListener("click", function () {
        var val = DATA.bodyRegions[parseInt(b.getAttribute("data-reg"), 10)].value;
        if (selectedSet[val]) {
          delete selectedSet[val];
          b.classList.remove("is-selected");
        } else {
          selectedSet[val] = true;
          b.classList.add("is-selected");
        }
        syncBtn();
      });
    });

    nextBtn.addEventListener("click", function () {
      state.bodyRegions = Object.keys(selectedSet);
      saveState();
      goToStep(10);
    });
  }

  // TELA 10 — Mini Showcase 7 min/dia
  function renderStep10MiniShowcase() {
    var focusText = (state.bodyRegions && state.bodyRegions.length)
      ? state.bodyRegions.join(" + ")
      : "Barriga, Postura e Firmeza";

    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge pnc-badge-coral">🪑 Desafio 21 Dias na cadeira</span></div>' +
      '<h1 class="pnc-title">Firmeza, postura e leveza em <span class="hl">7 minutos por dia</span></h1>' +
      '<p class="pnc-sub">Treinos ilustrados com voz guiada focados em <strong>' + esc(focusText) + '</strong>, sentada ou apoiada na cadeira da sua sala.</p>' +
      '<div class="pnc-chips">' +
      '<span class="pnc-chip">⏱️ 7 min/dia</span>' +
      '<span class="pnc-chip">🪑 Só uma cadeira</span>' +
      '<span class="pnc-chip">🛡️ Zero impacto</span>' +
      "</div>" +
      '<div class="pnc-roadmap pnc-stagger">' +
      '<div class="pnc-road-item" style="border-left-color:#9AA5B1;"><span class="pnc-road-badge" style="background:#7B8794;">HOJE</span><span style="font-size:13px;font-weight:600;">Corpo travado, inchaço abdominal e fibras profundas adormecidas</span></div>' +
      '<div class="pnc-road-item" style="border-left-color:#D96B52;"><span class="pnc-road-badge" style="background:#D96B52;">DIA 1</span><span style="font-size:13px;font-weight:600;">Primeiro treino de 7 minutos na cadeira com cronômetro na tela</span></div>' +
      '<div class="pnc-road-item" style="border-left-color:#3B7263;"><span class="pnc-road-badge" style="background:#3B7263;">DIA 14</span><span style="font-size:13px;font-weight:600;">Mais mobilidade, postura alinhada e roupas vestindo com mais conforto</span></div>' +
      '<div class="pnc-road-item" style="border-left-color:#1B874B;"><span class="pnc-road-badge" style="background:#1B874B;">DIA 21</span><span style="font-size:13px;font-weight:600;">Fibras profundas acordadas, barriga mais firme e hábito consolidado</span></div>' +
      "</div>" +
      '<button type="button" class="pnc-btn pnc-btn-primary" id="btn-next">Fazer os 3 Micro-Testes Rápidos →</button>' +
      "</section>";
    document.getElementById("btn-next").addEventListener("click", function () { goToStep(11); });
  }

  // TELA 11 — Micro-teste 1
  function renderStep11TestNeck() {
    var items = [
      { value: "Sim, faço com facilidade", icon: "✅" },
      { value: "Sinto rigidez ou puxão", icon: "😣" },
      { value: "Não consigo sem dor", icon: "🛑" },
    ];
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">🧪 Micro-teste 1 de 3 · responda de memória</span></div>' +
      '<h1 class="pnc-title">Sentada na cadeira, você consegue <span class="hl-sage">alongar o pescoço e girar os ombros</span> sem rigidez?</h1>' +
      '<div class="pnc-illus-frame"><img src="./assets/illustrations/test-neck.svg" alt="Alongamento suave de pescoço e ombros sentada na cadeira" width="360" height="220" /></div>' +
      renderSingleOptions(items, "testNeck") +
      "</section>";
    bindSingleOptions(items, "testNeck");
  }

  // TELA 12 — Micro-teste 2
  function renderStep12TestLegs() {
    var items = [
      { value: "Sim, sustento tranquilo", icon: "💪" },
      { value: "Consigo, mas sinto tremer", icon: "〰️" },
      { value: "Não consigo / força a lombar", icon: "⚠️" },
    ];
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">🧪 Micro-teste 2 de 3 · fibras profundas</span></div>' +
      '<h1 class="pnc-title">Sentada, você consegue <span class="hl">estender as pernas à frente por 15 segundos</span> sem forçar a lombar?</h1>' +
      '<div class="pnc-illus-frame"><img src="./assets/illustrations/test-legs.svg" alt="Extensão de pernas sentada na cadeira ativando abdômen profundo" width="360" height="220" /></div>' +
      renderSingleOptions(items, "testLegs") +
      "</section>";
    bindSingleOptions(items, "testLegs");
  }

  // TELA 13 — Micro-teste 3
  function renderStep13TestStairs() {
    var items = [
      { value: "Levanto e subo tranquila", icon: "✨" },
      { value: "Sinto cansaço e fôlego curto", icon: "😮‍💨" },
      { value: "Meus joelhos reclamam ou estalam", icon: "🦵" },
      { value: "Preciso apoiar as mãos para subir", icon: "🙌" },
    ];
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">🧪 Micro-teste 3 de 3 · estabilidade</span></div>' +
      '<h1 class="pnc-title">Ao <span class="hl-sage">levantar da cadeira sem apoiar as mãos</span> ou subir um lance de escadas, como você se sente?</h1>' +
      '<div class="pnc-illus-frame"><img src="./assets/illustrations/test-stairs.svg" alt="Teste de levantar da cadeira com braços cruzados" width="360" height="220" /></div>' +
      renderSingleOptions(items, "testStairs") +
      "</section>";
    bindSingleOptions(items, "testStairs");
  }

  // TELA 14 — Ciência: Duas camadas musculares (Powerhouse)
  function renderStep14Science() {
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge pnc-badge-coral">🧬 O segredo das 2 camadas</span></div>' +
      '<h1 class="pnc-title">Por que o exercício comum quase não chega nas <span class="hl">fibras profundas</span></h1>' +
      '<p class="pnc-sub">Seus músculos têm a camada de fora e a camada de dentro — o <strong>Powerhouse</strong>, que segura a barriga para dentro e sustenta a coluna.</p>' +
      '<div class="pnc-card" style="margin-bottom:14px;display:flex;flex-direction:column;gap:14px;">' +
      '<div class="pnc-meter-row">' +
      '<div class="pnc-meter-label"><span>🏃‍♀️ Caminhada / treino pesado</span><span style="color:var(--danger);">Mais camada externa</span></div>' +
      '<div class="pnc-meter-track"><div class="pnc-meter-fill" style="width:28%;background:var(--danger);"></div></div>' +
      "</div>" +
      '<div class="pnc-meter-row">' +
      '<div class="pnc-meter-label"><span>🪑 Pilates na Cadeira (7 min/dia)</span><span style="color:var(--cta-green);">Ativação direta das fibras profundas</span></div>' +
      '<div class="pnc-meter-track"><div class="pnc-meter-fill" style="width:89%;background:linear-gradient(90deg,var(--sage),var(--cta-green));"></div></div>' +
      "</div>" +
      "</div>" +
      '<div class="pnc-card pnc-card-sand" style="margin-bottom:16px;font-size:13px;color:var(--ink);">💡 Nos anos 30, o próprio Joseph Pilates já havia criado uma cadeira de exercícios para treinar o corpo inteiro em casa. Nosso protocolo leva esse princípio para a cadeira comum da sua sala.</div>' +
      '<button type="button" class="pnc-btn pnc-btn-primary" id="btn-next">Continuar Meu Perfil →</button>' +
      "</section>";
    document.getElementById("btn-next").addEventListener("click", function () { goToStep(15); });
  }

  // TELA 15 — Tendência de peso
  function renderStep15WeightChange() {
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">🧬 Mapeamento de biotipo</span></div>' +
      '<h1 class="pnc-title">Como o seu <span class="hl">peso costuma reagir</span> ao longo dos meses?</h1>' +
      '<p class="pnc-sub">Isso identifica seu biotipo e a forma como seu corpo responde aos movimentos.</p>' +
      renderSingleOptions(DATA.weightChanges, "weightChange") +
      "</section>";
    bindSingleOptions(DATA.weightChanges, "weightChange", function (item) {
      return { biotype: item.biotype || "Endomorfo" };
    });
  }

  // TELA 16 — Biotipo (Absolvição de culpa)
  function renderStep16Biotype() {
    var bio = state.biotype || "Endomorfo";
    var copy = DATA.biotypeCopy[bio] || DATA.biotypeCopy.Endomorfo;

    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge pnc-badge-coral">🧬 Leitura do seu perfil</span></div>' +
      '<h1 class="pnc-title">Seu biotipo predominante: <span class="hl">' + esc(bio) + "</span></h1>" +
      '<div class="pnc-card pnc-card-sage" style="margin:14px 0 16px;">' +
      '<div style="font-size:12px;font-weight:800;color:var(--sage);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;">' + esc(copy.badge) + "</div>" +
      '<h2 style="margin:0 0 8px;font-family:var(--font-serif);font-size:20px;color:var(--ink);">' + esc(copy.headline) + "</h2>" +
      '<p style="margin:0;font-size:13.8px;line-height:1.55;color:var(--ink-muted);">' + esc(copy.text) + "</p>" +
      "</div>" +
      '<button type="button" class="pnc-btn pnc-btn-primary" id="btn-next">Que Alívio Saber Disso! Continuar →</button>' +
      "</section>";
    document.getElementById("btn-next").addEventListener("click", function () { goToStep(17); });
  }

  // TELA 17 — Gatilho emocional
  function renderStep17Pride() {
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">🪞 Pergunta sincera</span></div>' +
      '<h1 class="pnc-title">Quando foi a última vez que você se olhou no espelho e <span class="hl">sentiu orgulho</span> do seu corpo?</h1>' +
      '<p class="pnc-sub">Lembrar desse momento é o primeiro passo para voltar a se reconhecer no espelho.</p>' +
      renderSingleOptions(DATA.prideOptions, "pride") +
      "</section>";
    bindSingleOptions(DATA.prideOptions, "pride");
  }

  // TELA 18 — Áreas de dor / proteção articular
  function renderStep18PainAreas() {
    var selectedSet = {};
    (state.painAreas || []).forEach(function (v) { selectedSet[v] = true; });

    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">🛡️ Versões adaptadas</span></div>' +
      '<h1 class="pnc-title">Você sente dor ou sensibilidade em <span class="hl-sage">alguma destas áreas</span>?</h1>' +
      '<p class="pnc-sub">No aplicativo você escolhe e ativa com 1 toque a versão adaptada para joelho, lombar ou ombro/cervical sempre que precisar.</p>' +
      '<div class="pnc-options pnc-stagger" style="margin-bottom:14px;">' +
      DATA.painAreas
        .map(function (p, i) {
          var cls = selectedSet[p.value] ? " is-selected" : "";
          return (
            '<button type="button" class="pnc-opt' + cls + '" data-pain="' + i + '">' +
            '<span class="pnc-opt-icon">' + p.icon + "</span>" +
            '<span class="pnc-opt-body"><span class="pnc-opt-label">' + esc(p.value) + "</span></span>" +
            '<span class="pnc-opt-check">✓</span>' +
            "</button>"
          );
        })
        .join("") +
      "</div>" +
      '<div class="pnc-card pnc-card-sage" style="margin-bottom:14px;font-size:12.5px;text-align:center;font-weight:700;color:var(--sage-dark);">🛡️ Tudo sentada ou apoiada na cadeira — sem ajoelhar nem deitar no chão.</div>' +
      '<button type="button" class="pnc-btn pnc-btn-primary" id="btn-pain-next">Proteger Minhas Articulações →</button>' +
      "</section>";

    var nextBtn = document.getElementById("btn-pain-next");
    function syncBtn() {
      nextBtn.disabled = Object.keys(selectedSet).length === 0;
    }
    syncBtn();

    var allBtns = appEl.querySelectorAll("[data-pain]");
    allBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        var idx = parseInt(b.getAttribute("data-pain"), 10);
        var item = DATA.painAreas[idx];
        if (item.exclusive) {
          selectedSet = {};
          selectedSet[item.value] = true;
          allBtns.forEach(function (other) { other.classList.remove("is-selected"); });
          b.classList.add("is-selected");
        } else {
          delete selectedSet["Nenhuma dor"];
          allBtns.forEach(function (other) {
            var oItem = DATA.painAreas[parseInt(other.getAttribute("data-pain"), 10)];
            if (oItem.exclusive) other.classList.remove("is-selected");
          });
          if (selectedSet[item.value]) {
            delete selectedSet[item.value];
            b.classList.remove("is-selected");
          } else {
            selectedSet[item.value] = true;
            b.classList.add("is-selected");
          }
        }
        syncBtn();
      });
    });

    nextBtn.addEventListener("click", function () {
      state.painAreas = Object.keys(selectedSet);
      saveState();
      goToStep(19);
    });
  }

  // TELA 19 — Ancoragem Financeira (Estúdio R$ 400/mês = R$ 4.800/ano vs Cadeira 7 min/dia)
  function renderStep19StudioAnchor() {
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge pnc-badge-coral">💡 Comparativo real</span></div>' +
      '<h1 class="pnc-title">Ative suas fibras profundas <span class="hl">sem pagar R$ 400/mês</span> em estúdio</h1>' +
      '<p class="pnc-sub">Só um estúdio de Pilates, a R$ 400 por mês, dá <strong>R$ 4.800 por ano</strong>. Compare com a sua sala:</p>' +
      '<div class="pnc-compare-grid">' +
      '<div class="pnc-compare-col is-bad">' +
      '<span class="pnc-compare-head">Estúdio de Pilates</span>' +
      '<div class="pnc-compare-price">R$ 400<span style="font-size:12px;font-family:var(--font-sans);">/mês</span></div>' +
      '<div style="font-size:11.5px;font-weight:800;color:var(--danger);margin-top:-4px;">= R$ 4.800 em 1 ano</div>' +
      '<ul class="pnc-compare-list">' +
      '<li>❌ Sessão + deslocamento</li>' +
      '<li>❌ Com hora marcada</li>' +
      '<li>❌ Mensalidade todo mês</li>' +
      '<li>❌ Parou de pagar, parou</li>' +
      "</ul></div>" +
      '<div class="pnc-compare-col is-good">' +
      '<span class="pnc-compare-head">Sua Cadeira em Casa</span>' +
      '<div class="pnc-compare-price">7 min<span style="font-size:12px;font-family:var(--font-sans);">/dia</span></div>' +
      '<div style="font-size:11.5px;font-weight:800;color:var(--sage);margin-top:-4px;">Na sua própria sala</div>' +
      '<ul class="pnc-compare-list">' +
      '<li>✅ Sem sair de casa</li>' +
      '<li>✅ No seu horário livre</li>' +
      '<li>✅ Só uma cadeira firme</li>' +
      '<li>✅ Versões adaptadas por dor</li>' +
      "</ul></div>" +
      "</div>" +
      '<p style="margin:0 0 14px;text-align:center;font-size:11px;color:var(--ink-soft);">Comparação com mensalidade de R$ 400. O valor varia por cidade e estúdio.</p>' +
      '<button type="button" class="pnc-btn pnc-btn-primary" id="btn-next">Quero Treinar na Minha Sala! →</button>' +
      "</section>";
    document.getElementById("btn-next").addEventListener("click", function () { goToStep(20); });
  }

  // TELA 20 — Ritmo inicial
  function renderStep20StartPace() {
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">🎚️ Calibração inicial</span></div>' +
      '<h1 class="pnc-title">Em qual ritmo você prefere <span class="hl-sage">começar a Semana 1</span>?</h1>' +
      '<p class="pnc-sub">No app, você escolhe o seu ritmo em cada treino e ativa adaptações para joelho, lombar ou ombro sempre que precisar.</p>' +
      renderSingleOptions(DATA.startPaces, "startPace") +
      "</section>";
    bindSingleOptions(DATA.startPaces, "startPace");
  }

  // TELA 21 — Rotina diária
  function renderStep21DailyRoutine() {
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">🚶‍♀️ Sua rotina hoje</span></div>' +
      '<h1 class="pnc-title">Como está sua rotina de <span class="hl">atividade física</span> hoje?</h1>' +
      '<p class="pnc-sub">Sem julgamentos — o Dia 1 foi pensado para qualquer nível, começando do zero.</p>' +
      renderSingleOptions(DATA.dailyRoutines, "dailyRoutine") +
      '<div class="pnc-card pnc-card-sage" style="margin-top:14px;text-align:center;font-size:12.5px;font-weight:700;color:var(--sage-dark);">💛 A maioria das mulheres começa totalmente parada — 7 minutos cabem até nos dias mais corridos.</div>' +
      "</section>";
    bindSingleOptions(DATA.dailyRoutines, "dailyRoutine");
  }

  // TELA 22 — Horário preferido para os 7 MINUTOS POR DIA (100% coerente com a VSL!)
  function renderStep22PreferredSlot() {
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge pnc-badge-coral">⏱️ Sempre 7 minutos por dia</span></div>' +
      '<h1 class="pnc-title">Qual o melhor horário para seus <span class="hl-sage">7 minutos na cadeira</span>?</h1>' +
      '<p class="pnc-sub">Todos os treinos do desafio duram exatamente <strong>7 minutos por dia</strong>. Escolha quando fica mais fácil encaixar:</p>' +
      renderSingleOptions(DATA.preferredSlots, "preferredSlot") +
      "</section>";
    bindSingleOptions(DATA.preferredSlots, "preferredSlot");
  }

  // TELA 23 — Roadmap 8 Semanas espelhando 7 minutos + horário escolhido
  function renderStep23Roadmap8W() {
    var paceObj = DATA.startPaces.find(function (p) { return p.value === state.startPace; }) || DATA.startPaces[0];
    var routObj = DATA.dailyRoutines.find(function (r) { return r.value === state.dailyRoutine; }) || DATA.dailyRoutines[0];
    var slotObj = DATA.preferredSlots.find(function (s) { return s.value === state.preferredSlot; }) || DATA.preferredSlots[0];

    var phases = [
      { wk: "SEM 1–2", desc: "Despertar das fibras profundas, menos rigidez e mais leveza no dia a dia", pct: 32, color: "#D96B52" },
      { wk: "SEM 3", desc: "Conclusão dos 21 dias: postura mais alinhada, barriga mais firme e hábito criado", pct: 58, color: "#C97A18" },
      { wk: "SEM 5–6", desc: "Evolução contínua com seu acesso de 1 ano — cintura respondendo sem efeito sanfona", pct: 82, color: "#2F5D50" },
      { wk: "SEM 7–8", desc: "Corpo mais forte e funcional, mais fôlego e disposição para aproveitar o dia", pct: 100, color: "#1B874B" },
    ];

    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">🗓️ Progressão estimada</span></div>' +
      '<h1 class="pnc-title">Ritmo calibrado: <span class="hl-sage">' + esc(paceObj.label) + "</span></h1>" +
      '<div class="pnc-card pnc-card-sage" style="margin-bottom:14px;text-align:center;font-size:13.5px;">Vamos encaixar <strong>7 minutos por dia (' + esc(slotObj.short) + ')</strong> em <strong>' + esc(routObj.short) + '</strong>, sem impacto e no seu ritmo.</div>' +
      '<div class="pnc-roadmap pnc-stagger">' +
      phases
        .map(function (ph) {
          return (
            '<div class="pnc-road-item" style="border-left-color:' + ph.color + ';">' +
            '<span class="pnc-road-badge" style="background:' + ph.color + ';">' + ph.wk + "</span>" +
            '<span style="flex:1;font-size:12.8px;font-weight:600;line-height:1.35;">' + ph.desc + "</span>" +
            '<span class="pnc-road-meter" aria-hidden="true"><span style="width:' + ph.pct + '%;background:' + ph.color + ';"></span></span>' +
            "</div>"
          );
        })
        .join("") +
      "</div>" +
      '<button type="button" class="pnc-btn pnc-btn-primary" id="btn-next">Adorei Essa Progressão! Continuar →</button>' +
      "</section>";
    document.getElementById("btn-next").addEventListener("click", function () { goToStep(24); });
  }

  // TELA 24 — Gráfico SVG Anti-Sofrimento
  function renderStep24NoSuffering() {
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge pnc-badge-coral">📈 Constância vence sofrimento</span></div>' +
      '<h1 class="pnc-title">Você não precisa <span class="hl">sofrer</span> para seu corpo voltar a responder</h1>' +
      '<p class="pnc-sub">Veja por que 7 minutos consistentes na cadeira vencem treinos exaustivos que machucam os joelhos:</p>' +
      '<div class="pnc-card" style="margin-bottom:16px;padding:14px;">' +
      '<svg viewBox="0 0 340 190" role="img" aria-label="Comparativo entre Pilates na Cadeira 7 minutos e treino de alto impacto">' +
      '<line x1="28" y1="158" x2="320" y2="158" stroke="#E2D5C7" stroke-width="2"/>' +
      '<line x1="28" y1="24" x2="28" y2="158" stroke="#E2D5C7" stroke-width="2"/>' +
      '<path d="M 32 146 C 86 90, 128 84, 174 114 C 224 146, 266 148, 314 148" fill="none" stroke="#C53A3A" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round"/>' +
      '<path class="pnc-curve-path" d="M 32 146 C 102 132, 184 96, 314 34" fill="none" stroke="#1B874B" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="314" cy="34" r="6" fill="#1B874B" stroke="#FFFFFF" stroke-width="2"/>' +
      '<rect x="172" y="18" width="136" height="24" rx="8" fill="#2F5D50"/>' +
      '<text x="240" y="34" text-anchor="middle" fill="#FAF7F4" font-size="10.5" font-weight="700">Pilates na Cadeira 7 min</text>' +
      '<text x="234" y="138" text-anchor="middle" fill="#C53A3A" font-size="10" font-weight="700">Alto impacto (dor + abandono)</text>' +
      '<text x="44" y="176" fill="#7B8794" font-size="10.5" font-weight="600">Dia 1</text>' +
      '<text x="170" y="176" text-anchor="middle" fill="#7B8794" font-size="10.5" font-weight="600">Dia 21</text>' +
      '<text x="302" y="176" text-anchor="end" fill="#7B8794" font-size="10.5" font-weight="600">8 Semanas</text>' +
      "</svg>" +
      '<ul class="pnc-list" style="margin-top:10px;">' +
      '<li><span class="pnc-list-ico">✓</span><span>Respeita suas articulações e ajuda a acalmar o estresse</span></li>' +
      '<li><span class="pnc-list-ico">✓</span><span>Fácil de manter todos os dias — é isso que firma o corpo de verdade</span></li>' +
      "</ul></div>" +
      '<button type="button" class="pnc-btn pnc-btn-primary" id="btn-next">Reta Final: Calcular Meu Perfil →</button>' +
      "</section>";
    document.getElementById("btn-next").addEventListener("click", function () { goToStep(25); });
  }

  // TELA 25 — Altura
  function renderStep25Height() {
    var min = 135, max = 205;
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">✅ Reta final · seu plano está quase pronto</span></div>' +
      '<h1 class="pnc-title">Qual é a sua <span class="hl">altura</span>?</h1>' +
      '<p class="pnc-sub">Usamos sua altura apenas no seu navegador para calcular seu IMC neste resumo. No app, você escolhe seu ritmo e ativa adaptações para joelho, lombar ou ombro quando precisar.</p>' +
      '<div class="pnc-metric-display"><span class="pnc-metric-num" id="val-h">' + state.heightCm + '</span><span class="pnc-metric-unit">cm</span></div>' +
      '<div class="pnc-stepper-row">' +
      '<button type="button" class="pnc-step-circle" data-dh="-5">-5</button>' +
      '<button type="button" class="pnc-step-circle" data-dh="-1">−</button>' +
      '<button type="button" class="pnc-step-circle" data-dh="1">+</button>' +
      '<button type="button" class="pnc-step-circle" data-dh="5">+5</button>' +
      "</div>" +
      '<input type="range" class="pnc-range" id="range-h" min="' + min + '" max="' + max + '" value="' + state.heightCm + '" aria-label="Altura em centímetros" />' +
      '<div class="pnc-range-ends"><span>' + min + ' cm</span><span>' + max + ' cm</span></div>' +
      '<button type="button" class="pnc-btn pnc-btn-primary" id="btn-next">Continuar →</button>' +
      '<div class="pnc-card pnc-card-sand" style="margin-top:14px;text-align:center;font-size:12.5px;">👍 <strong>Calculando seu IMC...</strong> na próxima tela você já verá seu indicador ao vivo.</div>' +
      "</section>";

    var valEl = document.getElementById("val-h");
    var rangeEl = document.getElementById("range-h");
    function setVal(v) {
      state.heightCm = Math.max(min, Math.min(max, v));
      valEl.textContent = state.heightCm;
      rangeEl.value = state.heightCm;
    }
    appEl.querySelectorAll("[data-dh]").forEach(function (b) {
      b.addEventListener("click", function () { setVal(state.heightCm + parseInt(b.getAttribute("data-dh"), 10)); });
    });
    rangeEl.addEventListener("input", function () { setVal(parseInt(rangeEl.value, 10)); });
    document.getElementById("btn-next").addEventListener("click", function () {
      var minSafe = minSafeGoalWeight(state.heightCm);
      if (state.goalWeightKg != null && state.goalWeightKg < minSafe) {
        state.goalWeightKg = computeSuggestedGoal(state.weightKg, state.heightCm);
      }
      saveState();
      goToStep(26);
    });
  }

  // TELA 26 — Peso Atual + IMC ao vivo
  function renderStep26Weight() {
    var min = 40, max = 160;
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">⚖️ Cálculo de IMC ao vivo</span></div>' +
      '<h1 class="pnc-title">Qual é o seu <span class="hl">peso atual</span>?</h1>' +
      '<p class="pnc-sub">Ajuste nos botões ou deslize a régua para ver seu indicador de IMC na hora:</p>' +
      '<div class="pnc-metric-display"><span class="pnc-metric-num" id="val-w">' + state.weightKg + '</span><span class="pnc-metric-unit">kg</span></div>' +
      '<div class="pnc-stepper-row">' +
      '<button type="button" class="pnc-step-circle" data-dw="-5">-5</button>' +
      '<button type="button" class="pnc-step-circle" data-dw="-1">−</button>' +
      '<button type="button" class="pnc-step-circle" data-dw="1">+</button>' +
      '<button type="button" class="pnc-step-circle" data-dw="5">+5</button>' +
      "</div>" +
      '<input type="range" class="pnc-range" id="range-w" min="' + min + '" max="' + max + '" value="' + state.weightKg + '" aria-label="Peso atual em quilos" />' +
      '<div class="pnc-range-ends"><span>' + min + ' kg</span><span>' + max + ' kg</span></div>' +
      '<button type="button" class="pnc-btn pnc-btn-primary" id="btn-next">Continuar →</button>' +
      '<div id="bmi-live-box"></div>' +
      "</section>";

    var valEl = document.getElementById("val-w");
    var rangeEl = document.getElementById("range-w");
    var bmiBox = document.getElementById("bmi-live-box");

    function updateBmiUI() {
      var info = getBmiInfo(calcBmi(state.weightKg, state.heightCm));
      bmiBox.innerHTML =
        '<div class="pnc-status-box ' + info.cls + '">' +
        '<p style="margin:0 0 4px;font-size:14px;font-weight:800;">' + info.emoji + " Seu IMC é <strong>" + info.val + "</strong> (" + info.label + ")</p>" +
        '<p style="margin:0;font-size:12.5px;color:var(--ink-muted);line-height:1.45;">' + esc(info.detail) + "</p>" +
        "</div>";
    }

    function setVal(v) {
      state.weightKg = Math.max(min, Math.min(max, v));
      valEl.textContent = state.weightKg;
      rangeEl.value = state.weightKg;
      updateBmiUI();
    }

    updateBmiUI();
    appEl.querySelectorAll("[data-dw]").forEach(function (b) {
      b.addEventListener("click", function () { setVal(state.weightKg + parseInt(b.getAttribute("data-dw"), 10)); });
    });
    rangeEl.addEventListener("input", function () { setVal(parseInt(rangeEl.value, 10)); });
    document.getElementById("btn-next").addEventListener("click", function () {
      state.goalWeightKg = computeSuggestedGoal(state.weightKg, state.heightCm);
      saveState();
      goToStep(27);
    });
  }

  // TELA 27 — Idade Exata
  function renderStep27ExactAge() {
    var min = 25, max = 85;
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">🎂 Ajuste preciso do perfil</span></div>' +
      '<h1 class="pnc-title">Qual é a sua <span class="hl-sage">idade exata</span>?</h1>' +
      '<p class="pnc-sub">Usamos sua idade apenas para refinar o resumo do seu perfil aqui na avaliação. No app, você segue no seu ritmo e ativa adaptações para joelho, lombar ou ombro quando precisar.</p>' +
      '<div class="pnc-metric-display"><span class="pnc-metric-num" id="val-age">' + state.exactAge + '</span><span class="pnc-metric-unit">anos</span></div>' +
      '<div class="pnc-stepper-row">' +
      '<button type="button" class="pnc-step-circle" data-da="-5">-5</button>' +
      '<button type="button" class="pnc-step-circle" data-da="-1">−</button>' +
      '<button type="button" class="pnc-step-circle" data-da="1">+</button>' +
      '<button type="button" class="pnc-step-circle" data-da="5">+5</button>' +
      "</div>" +
      '<input type="range" class="pnc-range" id="range-age" min="' + min + '" max="' + max + '" value="' + state.exactAge + '" aria-label="Idade exata em anos" />' +
      '<div class="pnc-range-ends"><span>' + min + ' anos</span><span>' + max + ' anos</span></div>' +
      '<button type="button" class="pnc-btn pnc-btn-primary" id="btn-next">Continuar →</button>' +
      "</section>";

    var valEl = document.getElementById("val-age");
    var rangeEl = document.getElementById("range-age");
    function setVal(v) {
      state.exactAge = Math.max(min, Math.min(max, v));
      valEl.textContent = state.exactAge;
      rangeEl.value = state.exactAge;
    }
    appEl.querySelectorAll("[data-da]").forEach(function (b) {
      b.addEventListener("click", function () { setVal(state.exactAge + parseInt(b.getAttribute("data-da"), 10)); });
    });
    rangeEl.addEventListener("input", function () { setVal(parseInt(rangeEl.value, 10)); });
    document.getElementById("btn-next").addEventListener("click", function () { saveState(); goToStep(28); });
  }

  // TELA 28 — Peso Desejado + Limite saudável (IMC >= 18,5) sem selo "META REALISTA" para metas extremas
  function renderStep28GoalWeight() {
    var min = minSafeGoalWeight(state.heightCm);
    var max = Math.max(140, state.weightKg + 15);
    if (state.goalWeightKg == null || state.goalWeightKg < min || state.goalWeightKg > max) {
      state.goalWeightKg = computeSuggestedGoal(state.weightKg, state.heightCm);
    }

    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge pnc-badge-coral">🎯 Sua meta pessoal de referência</span></div>' +
      '<h1 class="pnc-title">Qual peso você gostaria de <span class="hl">alcançar no longo prazo</span>?</h1>' +
      '<p class="pnc-sub">Peso atual registrado: <strong>' + state.weightKg + ' kg</strong> · Limite mínimo saudável (IMC ≥ 18,5): <strong>' + min + ' kg</strong>.</p>' +
      '<div class="pnc-metric-display"><span class="pnc-metric-num" id="val-gw">' + state.goalWeightKg + '</span><span class="pnc-metric-unit">kg</span></div>' +
      '<div class="pnc-stepper-row">' +
      '<button type="button" class="pnc-step-circle" data-dgw="-5">-5</button>' +
      '<button type="button" class="pnc-step-circle" data-dgw="-1">−</button>' +
      '<button type="button" class="pnc-step-circle" data-dgw="1">+</button>' +
      '<button type="button" class="pnc-step-circle" data-dgw="5">+5</button>' +
      "</div>" +
      '<input type="range" class="pnc-range" id="range-gw" min="' + min + '" max="' + max + '" value="' + state.goalWeightKg + '" aria-label="Peso desejado em quilos" />' +
      '<div class="pnc-range-ends"><span>' + min + ' kg (IMC ≥ 18,5)</span><span>' + max + ' kg</span></div>' +
      '<button type="button" class="pnc-btn pnc-btn-primary" id="btn-next">Confirmar Minha Meta →</button>' +
      '<div id="goal-live-box"></div>' +
      "</section>";

    var valEl = document.getElementById("val-gw");
    var rangeEl = document.getElementById("range-gw");
    var goalBox = document.getElementById("goal-live-box");

    function updateGoalUI() {
      var diff = state.weightKg - state.goalWeightKg;
      var pct = state.weightKg > 0 ? (diff / state.weightKg) * 100 : 0;
      var goalBmi = calcBmi(state.goalWeightKg, state.heightCm).toFixed(1).replace(".", ",");
      var floorNote =
        state.goalWeightKg === min
          ? '<p style="margin:6px 0 0;font-size:11.5px;color:var(--sage-dark);font-weight:700;">🛡️ Limite saudável atingido: mantemos o mínimo de ' + min + ' kg (IMC ' + goalBmi + ') para respeitar IMC ≥ 18,5.</p>'
          : "";

      if (diff === 0) {
        goalBox.innerHTML =
          '<div class="pnc-status-box is-green"><p style="margin:0;font-size:13.5px;font-weight:700;">✨ Foco em firmeza e postura: manter os ' + state.weightKg + ' kg trocando inchaço abdominal por tônus e mobilidade.</p>' + floorNote + "</div>";
      } else if (diff < 0) {
        goalBox.innerHTML =
          '<div class="pnc-status-box is-yellow"><p style="margin:0;font-size:13.5px;font-weight:700;">💪 Meta de fortalecimento (+' + Math.abs(diff) + ' kg): foco em tônus profundo, postura e força na cadeira.</p>' + floorNote + "</div>";
      } else if (pct <= 6 && diff <= 6) {
        goalBox.innerHTML =
          '<div class="pnc-status-box is-green">' +
          '<p style="margin:0 0 4px;font-size:14px;font-weight:800;">🌿 Meta gradual de referência: -' + diff + ' kg (' + pct.toFixed(1).replace(".", ",") + '% do peso)</p>' +
          '<p style="margin:0;font-size:12.5px;color:var(--ink-muted);">Foco em desinchaço, mobilidade e firmeza com constância diária de 7 minutos. A mudança na balança varia conforme alimentação e sono.</p>' +
          floorNote +
          "</div>";
      } else if (pct <= 12) {
        goalBox.innerHTML =
          '<div class="pnc-status-box is-yellow">' +
          '<p style="margin:0 0 4px;font-size:14px;font-weight:800;">💛 Meta de médio prazo: -' + diff + ' kg (' + pct.toFixed(1).replace(".", ",") + '% do peso)</p>' +
          '<p style="margin:0;font-size:12.5px;color:var(--ink-muted);">Mudanças graduais acontecem ao longo das semanas combinando movimento, alimentação e sono — os 21 dias constroem sua base de constância.</p>' +
          floorNote +
          "</div>";
      } else {
        goalBox.innerHTML =
          '<div class="pnc-status-box is-orange">' +
          '<p style="margin:0 0 4px;font-size:14px;font-weight:800;">🛡️ Meta de longo prazo: -' + diff + ' kg (' + pct.toFixed(1).replace(".", ",") + '% do peso)</p>' +
          '<p style="margin:0;font-size:12.5px;color:var(--ink-muted);">Reduções maiores acontecem ao longo de meses combinando movimento, alimentação e sono. Nos primeiros 21 dias, o foco é constância, desinchaço, mobilidade e firmeza.</p>' +
          floorNote +
          "</div>";
      }
    }

    function setVal(v) {
      state.goalWeightKg = Math.max(min, Math.min(max, v));
      valEl.textContent = state.goalWeightKg;
      rangeEl.value = state.goalWeightKg;
      updateGoalUI();
    }

    updateGoalUI();
    appEl.querySelectorAll("[data-dgw]").forEach(function (b) {
      b.addEventListener("click", function () { setVal(state.goalWeightKg + parseInt(b.getAttribute("data-dgw"), 10)); });
    });
    rangeEl.addEventListener("input", function () { setVal(parseInt(rangeEl.value, 10)); });
    document.getElementById("btn-next").addEventListener("click", function () { saveState(); goToStep(29); });
  }

  // TELA 29 — Corpo desejado
  function renderStep29IdealBody() {
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">✨ Visualizando a mudança</span></div>' +
      '<h1 class="pnc-title">Como você gostaria de <span class="hl-sage">se sentir no seu corpo</span>?</h1>' +
      '<p class="pnc-sub">Escolha a sensação que mais representa o que você busca hoje:</p>' +
      renderSingleOptions(DATA.idealBodies, "idealBody") +
      "</section>";
    bindSingleOptions(DATA.idealBodies, "idealBody");
  }

  // TELA 30 — Hábitos alimentares
  function renderStep30EatingHabits() {
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">🍽️ Hábitos do dia a dia</span></div>' +
      '<h1 class="pnc-title">Como costuma ser sua <span class="hl">alimentação</span> durante a semana?</h1>' +
      '<p class="pnc-sub">O desafio não exige dieta extrema — isso nos ajuda a entender seu ritmo atual.</p>' +
      renderSingleOptions(DATA.eatingHabits, "eatingHabit") +
      "</section>";
    bindSingleOptions(DATA.eatingHabits, "eatingHabit");
  }

  // TELA 31 — Respiração, Cortisol e Sono
  function renderStep31CortisolSleep() {
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">🫀 Respiração &amp; Estresse</span></div>' +
      '<h1 class="pnc-title">Movimentos lentos + respiração ajudam a <span class="hl-sage">desacelerar o estresse e dormir melhor</span></h1>' +
      '<p class="pnc-sub">O sono afeta diretamente o metabolismo e o equilíbrio diário — por isso combinamos respiração guiada nos 7 minutos:</p>' +
      '<div class="pnc-card" style="margin-bottom:16px;">' +
      '<div class="pnc-roadmap" style="margin-bottom:0;">' +
      '<div class="pnc-road-item" style="border-left-color:var(--sage);"><span style="font-size:20px;">🌬️</span><span style="font-size:13px;"><strong>1. Respiração profunda na cadeira</strong> alivia tensão nos ombros e no pescoço</span></div>' +
      '<div class="pnc-road-item" style="border-left-color:var(--coral);"><span style="font-size:20px;">📉</span><span style="font-size:13px;"><strong>2. Menos estresse e cortisol alto</strong> reduz o ciclo de fadiga e retenção</span></div>' +
      '<div class="pnc-road-item" style="border-left-color:var(--cta-green);"><span style="font-size:20px;">🌙</span><span style="font-size:13px;"><strong>3. Noites mais tranquilas</strong> devolvem disposição ao acordar</span></div>' +
      "</div></div>" +
      '<button type="button" class="pnc-btn pnc-btn-primary" id="btn-next">Última Pergunta →</button>' +
      "</section>";
    document.getElementById("btn-next").addEventListener("click", function () { goToStep(32); });
  }

  // TELA 32 — Energia e Hidratação
  function renderStep32EnergyWater() {
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge pnc-badge-coral">⚡ Última pergunta</span></div>' +
      '<h1 class="pnc-title">Como estão sua <span class="hl">energia e hidratação</span> ao longo do dia?</h1>' +
      '<p class="pnc-sub">Ao tocar abaixo, vamos reunir os sinais identificados no seu perfil gratuitamente.</p>' +
      renderSingleOptions(DATA.energyWaterOptions, "energyWater") +
      "</section>";
    bindSingleOptions(DATA.energyWaterOptions, "energyWater", function (item) {
      return {
        energyLabel: item.energyLabel,
        waterLabel: item.waterLabel,
      };
    });
  }

  // TELA 33 — Loading 1
  function renderStep33Loading1() {
    var msgs = [
      "Calculando seu IMC e perfil corporal no navegador...",
      hasHormonalSignals()
        ? "Analisando sinais que podem estar ligados à rotina e ao cortisol..."
        : "Analisando seus micro-testes de mobilidade na cadeira...",
      "Preparando recomendações de ritmo e adaptações (joelho, lombar ou ombro)...",
      "Organizando o resumo do seu perfil...",
    ];
    renderCircularLoading(
      "Analisando suas respostas",
      msgs,
      3000,
      '<div class="pnc-card pnc-card-sand" style="text-align:center;font-size:13px;">🔒 Tudo calculado no seu navegador: idade (<strong>' + state.exactAge + ' anos</strong>), biotipo (<strong>' + esc(state.biotype || "Endomorfo") + '</strong>) e seus 3 micro-testes na cadeira.</div>',
      function () { goToStep(34); }
    );
  }

  function renderCircularLoading(heading, messages, totalMs, extraHtml, onDone) {
    var r = 56;
    var circ = 2 * Math.PI * r;
    appEl.innerHTML =
      '<section class="pnc-step" style="text-align:center;">' +
      '<div class="pnc-ring-wrap">' +
      '<svg class="pnc-ring-svg" viewBox="0 0 132 132">' +
      '<circle cx="66" cy="66" r="' + r + '" fill="none" stroke="#EFE7DE" stroke-width="10"/>' +
      '<circle id="pnc-ring-arc" cx="66" cy="66" r="' + r + '" fill="none" stroke="#2F5D50" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + circ + '" stroke-dashoffset="' + circ + '"/>' +
      "</svg>" +
      '<div class="pnc-ring-pct"><span id="pnc-ring-num">0%</span></div>' +
      "</div>" +
      '<h1 class="pnc-title">' + heading + "</h1>" +
      '<p id="pnc-load-msg" class="pnc-sub" style="font-weight:700;color:var(--coral-dark);">' + esc(messages[0]) + "</p>" +
      (extraHtml || "") +
      "</section>";

    var arcEl = document.getElementById("pnc-ring-arc");
    var numEl = document.getElementById("pnc-ring-num");
    var msgEl = document.getElementById("pnc-load-msg");
    var start = Date.now();
    var dur = prefersReducedMotion() ? 700 : totalMs;

    var timer = addInterval(function () {
      var elapsed = Date.now() - start;
      var p = Math.min(1, elapsed / dur);
      var pct = Math.round(p * 100);
      arcEl.style.strokeDashoffset = String(circ * (1 - p));
      numEl.textContent = pct + "%";
      var msgIdx = Math.min(messages.length - 1, Math.floor(p * messages.length));
      msgEl.textContent = messages[msgIdx];
      if (p >= 1) {
        clearInterval(timer);
        addTimeout(onDone, 280);
      }
    }, 40);
  }

  // TELA 34 — Painel de Resultado: "Sinais identificados no seu perfil" (condicional e educativo)
  function renderStep34ProfileSignals() {
    var bmi = calcBmi(state.weightKg, state.heightCm);
    var info = getBmiInfo(bmi);
    var noPain = hasNoPainSelected();
    var pains = noPain ? "Nenhuma restrição articular informada" : (state.painAreas || []).join(", ");
    var habitObj = DATA.eatingHabits.find(function (h) { return h.value === state.eatingHabit; }) || { short: "Rotina diária" };
    var showHormonal = hasHormonalSignals();
    var hasJointComplaint = (state.complaints || []).some(function (v) {
      return v.toLowerCase().indexOf("dor") !== -1;
    });

    var signalHtml = showHormonal
      ? '<li><span class="pnc-list-ico coral">⚠️</span><span><strong>Sinais identificados:</strong> os sintomas que você marcou <strong>podem estar ligados a sinais de queda hormonal e cortisol alto</strong>, frequentemente associados às fibras profundas adormecidas.</span></li>'
      : hasJointComplaint
      ? '<li><span class="pnc-list-ico">🛡️</span><span><strong>Sinais identificados:</strong> seu foco principal é mobilidade, conforto articular e fortalecimento suave das <strong>fibras profundas</strong> sem impacto.</span></li>'
      : '<li><span class="pnc-list-ico">🌿</span><span><strong>Sinais identificados:</strong> perfil ideal para acordar e fortalecer as <strong>fibras profundas</strong> com conforto e constância em 7 minutos por dia.</span></li>';

    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge pnc-badge-coral">📋 Resumo das suas respostas</span></div>' +
      '<h1 class="pnc-title"><span class="hl-sage">Sinais identificados</span> no seu perfil</h1>' +
      '<p class="pnc-sub">Veja o que suas respostas e os 3 micro-testes na cadeira mostraram:</p>' +

      '<div class="pnc-card" style="margin-bottom:12px;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:800;">' +
      '<span>Índice de Massa Corporal (IMC)</span>' +
      '<span style="color:var(--sage);">IMC ' + info.val + "</span>" +
      "</div>" +
      '<div class="pnc-bmi-bar">' +
      '<div class="pnc-bmi-segments"><span></span><span></span><span></span><span></span></div>' +
      '<div class="pnc-bmi-pin" id="pnc-bmi-pin" style="left:4%;"></div>' +
      "</div>" +
      '<div class="pnc-bmi-labels"><span>Abaixo</span><span>Normal</span><span>Sobrepeso</span><span>Atenção</span></div>' +
      '<div class="pnc-status-box ' + info.cls + '" style="margin-top:12px;text-align:left;">' +
      '<div style="font-size:13px;font-weight:800;margin-bottom:3px;">' + info.emoji + " " + esc(info.alert) + "</div>" +
      '<div style="font-size:12.5px;color:var(--ink-muted);line-height:1.45;">' + esc(info.detail) + "</div>" +
      "</div></div>" +

      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px;">' +
      '<div class="pnc-card" style="padding:11px 8px;text-align:center;"><div style="font-size:10px;font-weight:800;color:var(--ink-soft);">PESO ATUAL</div><div style="font-size:17px;font-weight:800;color:var(--sage);margin-top:2px;">' + state.weightKg + ' kg</div></div>' +
      '<div class="pnc-card" style="padding:11px 8px;text-align:center;"><div style="font-size:10px;font-weight:800;color:var(--ink-soft);">ALTURA</div><div style="font-size:17px;font-weight:800;color:var(--sage);margin-top:2px;">' + state.heightCm + ' cm</div></div>' +
      '<div class="pnc-card" style="padding:11px 8px;text-align:center;"><div style="font-size:10px;font-weight:800;color:var(--ink-soft);">IDADE</div><div style="font-size:17px;font-weight:800;color:var(--sage);margin-top:2px;">' + state.exactAge + ' anos</div></div>' +
      "</div>" +

      '<div class="pnc-card" style="margin-bottom:10px;">' +
      '<ul class="pnc-list">' +
      signalHtml +
      '<li><span class="pnc-list-ico">🧬</span><span><strong>Biotipo:</strong> ' + esc(state.biotype || "Endomorfo") + " · Alimentação: " + esc(habitObj.short) + "</span></li>" +
      '<li><span class="pnc-list-ico">🛡️</span><span><strong>Áreas para proteger:</strong> ' + esc(pains) + "</span></li>" +
      '<li><span class="pnc-list-ico">⚡</span><span><strong>Energia / Hidratação:</strong> ' + esc(state.energyLabel || "Oscilante") + " · " + esc(state.waterLabel || "Moderada") + "</span></li>" +
      '<li><span class="pnc-list-ico">📱</span><span><strong>Como funciona no app:</strong> você escolhe seu ritmo e ativa com 1 toque as adaptações para joelho, lombar ou ombro sempre que precisar.</span></li>' +
      "</ul></div>" +
      '<p style="margin:0 0 14px;text-align:center;font-size:11px;color:var(--ink-soft);">Este teste é educativo e não substitui avaliação médica.</p>' +

      '<button type="button" class="pnc-btn pnc-btn-primary" id="btn-next">Ver Minha Projeção de 8 Semanas →</button>' +
      "</section>";

    addTimeout(function () {
      var pin = document.getElementById("pnc-bmi-pin");
      if (pin) pin.style.left = info.pct + "%";
    }, 120);

    document.getElementById("btn-next").addEventListener("click", function () { goToStep(35); });
  }

  // TELA 35 — Compromisso final
  function renderStep35Readiness() {
    var items = [
      { value: "Sim, quero começar ainda hoje!", icon: "🔥", desc: "Separo 7 minutinhos sentada na minha sala" },
      { value: "Sim, vou começar amanhã de manhã", icon: "🌅", desc: "Quero criar esse hábito logo ao acordar" },
      { value: "Estou em dúvida, mas quero ver como funciona", icon: "🌿", desc: "Quero assistir à explicação primeiro" },
    ];
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">💛 Compromisso com você</span></div>' +
      '<h1 class="pnc-title">Você está pronta para dedicar <span class="hl">7 minutos por dia</span> ao seu corpo?</h1>' +
      '<p class="pnc-sub">Seu desafio Pilates na Cadeira 21D está sendo finalizado agora.</p>' +
      renderSingleOptions(items, "readiness") +
      "</section>";
    bindSingleOptions(items, "readiness");
  }

  // TELA 36 — Loading 2
  function renderStep36Loading2() {
    var noPain = hasNoPainSelected();
    var painMsg = noPain
      ? "Preparando protocolo completo sem restrições articulares..."
      : "Separando recomendações de adaptação para " + (state.painAreas || []).join(", ") + "...";

    var msgs = [
      "Organizando seus treinos ilustrados com voz guiada de 7 minutos...",
      painMsg,
      "Reunindo foco educativo em " + ((state.bodyRegions && state.bodyRegions[0]) || "Fibras Profundas e Postura") + "...",
      "Finalizando sua projeção de constância em 8 semanas...",
    ];

    var slides = [
      { tag: "SEMANA 1", title: "Despertar sem impacto", desc: "7 minutos de respiração e ativações sentadas para soltar a rigidez." },
      { tag: "SEMANA 2", title: "Cintura mais leve", desc: "Ativação progressiva das fibras profundas — mais firmeza e postura." },
      { tag: "SEMANA 3 (21 DIAS)", title: "Hábito consolidado", desc: "Corpo respondendo melhor, mais disposição e evolução salva no registro de progresso." },
    ];

    var carouselHtml =
      '<div class="pnc-card pnc-card-sage" style="text-align:left;margin-top:6px;">' +
      '<div style="font-size:11px;font-weight:800;letter-spacing:0.06em;color:var(--coral-dark);text-transform:uppercase;margin-bottom:4px;" id="pnc-l2-tag">' + slides[0].tag + "</div>" +
      '<div style="font-family:var(--font-serif);font-size:18px;font-weight:700;color:var(--sage-dark);margin-bottom:4px;" id="pnc-l2-title">' + slides[0].title + "</div>" +
      '<div style="font-size:13px;color:var(--ink-muted);line-height:1.45;" id="pnc-l2-desc">' + slides[0].desc + "</div>" +
      '<div style="margin-top:10px;font-size:11px;color:var(--ink-soft);">Etapas educativas do Pilates na Cadeira 21D</div>' +
      "</div>";

    renderCircularLoading("Montando seu Desafio 21D", msgs, 3400, carouselHtml, function () {
      goToStep(37);
    });

    var idx = 0;
    addInterval(function () {
      idx = (idx + 1) % slides.length;
      var t = document.getElementById("pnc-l2-tag");
      var h = document.getElementById("pnc-l2-title");
      var d = document.getElementById("pnc-l2-desc");
      if (t && h && d) {
        t.textContent = slides[idx].tag;
        h.textContent = slides[idx].title;
        d.textContent = slides[idx].desc;
      }
    }, 1100);
  }

  // TELA 37 — Projeção Realista em 8 Semanas (constância, desinchaço, mobilidade e firmeza — sem promessa literal de kg/8 sem)
  function renderStep37WeightProjection() {
    var cw = Number(state.weightKg) || 72;
    var minSafe = minSafeGoalWeight(state.heightCm);
    var gw =
      state.goalWeightKg != null
        ? Math.max(minSafe, Number(state.goalWeightKg))
        : computeSuggestedGoal(cw, state.heightCm);

    var W = 340, H = 225, padL = 34, padR = 30, padT = 48, padB = 34;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;
    var xs = [0, 0.34, 0.68, 1].map(function (f) { return padL + f * plotW; });
    var scores = [20, 52, 78, 94];
    var ys = scores.map(function (v) { return padT + ((100 - v) / 100) * plotH; });

    var dPath = "M " + xs[0].toFixed(1) + " " + ys[0].toFixed(1);
    for (var i = 0; i < xs.length - 1; i++) {
      var mx = ((xs[i] + xs[i + 1]) / 2).toFixed(1);
      dPath +=
        " C " + mx + " " + ys[i].toFixed(1) + ", " +
        mx + " " + ys[i + 1].toFixed(1) + ", " +
        xs[i + 1].toFixed(1) + " " + ys[i + 1].toFixed(1);
    }
    var baseLine = (padT + plotH).toFixed(1);
    var areaPath = dPath + " L " + xs[3].toFixed(1) + " " + baseLine + " L " + xs[0].toFixed(1) + " " + baseLine + " Z";

    var refNote =
      gw < cw
        ? '<div class="pnc-card pnc-card-sand" style="margin-bottom:14px;padding:12px 14px;font-size:12.5px;line-height:1.45;color:var(--ink);">🎯 <strong>Sua meta pessoal de referência (' + gw + ' kg):</strong> mudanças na balança acontecem no seu ritmo e dependem também de alimentação e sono. Nas próximas 8 semanas, os 7 min/dia constroem <strong>constância, desinchaço, mobilidade e firmeza profunda</strong>.</div>'
        : "";

    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge">📈 Evolução estimada</span></div>' +
      '<h1 class="pnc-title">Sua jornada em <span class="hl">8 semanas</span>: constância, desinchaço e <span class="hl-sage">firmeza</span></h1>' +
      '<p class="pnc-sub">Evolução gradual de mobilidade, postura e tônus profundo para o seu biotipo <strong>' + esc(state.biotype || "Endomorfo") + '</strong> — começando pelos 21 dias.</p>' +
      '<div class="pnc-card" style="padding:12px;margin-bottom:14px;">' +
      '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Curva ilustrativa de evolução em constância, mobilidade e firmeza em 8 semanas">' +
      '<defs><linearGradient id="pncAreaGrad" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#D96B52" stop-opacity="0.24"/>' +
      '<stop offset="100%" stop-color="#2F5D50" stop-opacity="0.22"/>' +
      "</linearGradient></defs>" +
      '<line x1="' + padL + '" y1="' + baseLine + '" x2="' + (W - 20) + '" y2="' + baseLine + '" stroke="#E2D5C7" stroke-width="1.5"/>' +
      '<line x1="' + padL + '" y1="' + ys[3].toFixed(1) + '" x2="' + (W - 20) + '" y2="' + ys[3].toFixed(1) + '" stroke="#2F5D50" stroke-width="1.5" stroke-dasharray="5 5" opacity="0.4"/>' +
      '<path d="' + areaPath + '" fill="url(#pncAreaGrad)"/>' +
      '<path class="pnc-curve-path" d="' + dPath + '" fill="none" stroke="#2F5D50" stroke-width="3.5" stroke-linecap="round"/>' +
      '<circle cx="' + xs[0].toFixed(1) + '" cy="' + ys[0].toFixed(1) + '" r="6" fill="#D96B52" stroke="#FFFFFF" stroke-width="2.5"/>' +
      '<rect x="' + (xs[0] - 8).toFixed(1) + '" y="' + (ys[0] - 32).toFixed(1) + '" width="82" height="22" rx="6" fill="#D96B52"/>' +
      '<text x="' + (xs[0] + 33).toFixed(1) + '" y="' + (ys[0] - 17).toFixed(1) + '" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="800">Dia 1 · Início</text>' +
      '<circle cx="' + xs[1].toFixed(1) + '" cy="' + ys[1].toFixed(1) + '" r="5" fill="#C97A18" stroke="#FFFFFF" stroke-width="2"/>' +
      '<text x="' + xs[1].toFixed(1) + '" y="' + (ys[1] - 12).toFixed(1) + '" text-anchor="middle" fill="#8A510B" font-size="9.5" font-weight="800">Dia 21 · Hábito</text>' +
      '<circle cx="' + xs[2].toFixed(1) + '" cy="' + ys[2].toFixed(1) + '" r="5" fill="#2F5D50" stroke="#FFFFFF" stroke-width="2"/>' +
      '<text x="' + xs[2].toFixed(1) + '" y="' + (ys[2] - 12).toFixed(1) + '" text-anchor="middle" fill="#2F5D50" font-size="9.5" font-weight="800">Mais firmeza</text>' +
      '<circle cx="' + xs[3].toFixed(1) + '" cy="' + ys[3].toFixed(1) + '" r="6.5" fill="#1B874B" stroke="#FFFFFF" stroke-width="2.5"/>' +
      '<rect x="' + (xs[3] - 116).toFixed(1) + '" y="' + (ys[3] - 42).toFixed(1) + '" width="124" height="32" rx="7" fill="#2F5D50"/>' +
      '<text x="' + (xs[3] - 54).toFixed(1) + '" y="' + (ys[3] - 29).toFixed(1) + '" text-anchor="middle" fill="#EFE7DE" font-size="8.5" font-weight="700">Em 8 semanas</text>' +
      '<text x="' + (xs[3] - 54).toFixed(1) + '" y="' + (ys[3] - 16).toFixed(1) + '" text-anchor="middle" fill="#FFE08A" font-size="10.5" font-weight="800">Leveza + Firmeza</text>' +
      '<text x="' + xs[0].toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" fill="#7B8794" font-size="11" font-weight="700">Sem 1</text>' +
      '<text x="' + xs[1].toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" fill="#7B8794" font-size="11" font-weight="700">Sem 3</text>' +
      '<text x="' + xs[2].toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" fill="#7B8794" font-size="11" font-weight="700">Sem 6</text>' +
      '<text x="' + xs[3].toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" fill="#2F5D50" font-size="11" font-weight="800">Sem 8</text>' +
      "</svg>" +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px;">' +
      '<div style="background:var(--sand);border-radius:10px;padding:8px 6px;text-align:center;"><div style="font-size:11px;font-weight:800;color:var(--sage-dark);">🍃 Desinchaço</div><div style="font-size:10.5px;color:var(--ink-muted);margin-top:2px;">Menos retenção e cintura mais leve</div></div>' +
      '<div style="background:var(--sand);border-radius:10px;padding:8px 6px;text-align:center;"><div style="font-size:11px;font-weight:800;color:var(--sage-dark);">🪷 Mobilidade</div><div style="font-size:10.5px;color:var(--ink-muted);margin-top:2px;">Menos rigidez e postura alinhada</div></div>' +
      '<div style="background:var(--sand);border-radius:10px;padding:8px 6px;text-align:center;"><div style="font-size:11px;font-weight:800;color:var(--sage-dark);">✨ Firmeza</div><div style="font-size:10.5px;color:var(--ink-muted);margin-top:2px;">Fibras profundas ativas no dia a dia</div></div>' +
      "</div>" +
      '<p style="margin:8px 0 0;text-align:center;font-size:11px;color:var(--ink-soft);">Projeção ilustrativa de constância e bem-estar. Resultados variam de mulher para mulher e dependem também da alimentação e do sono.</p>' +
      "</div>" +
      refNote +
      '<button type="button" class="pnc-btn pnc-btn-primary" id="btn-next">Ver Como Funciona o Aplicativo →</button>' +
      "</section>";

    document.getElementById("btn-next").addEventListener("click", function () { goToStep(38); });
  }

  // Prévia real e legível do Web App (usa os prints WebP reais de config.js em tamanho grande no celular)
  function renderAppPreviewHtml(indices) {
    var allScreens = (CFG.appScreens || []).filter(function (s) { return s && s.src; });
    var screens = indices && indices.length
      ? indices.map(function (i) { return allScreens[i]; }).filter(Boolean)
      : allScreens;

    if (screens.length > 0) {
      return (
        '<div class="pnc-app-mockup">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;font-size:11.5px;font-weight:700;opacity:0.92;">' +
        '<span>📱 Telas reais do Web App</span>' +
        '<span style="background:rgba(250,247,244,0.18);padding:3px 9px;border-radius:999px;">Deslize →</span>' +
        "</div>" +
        '<div class="pnc-screen-carousel">' +
        screens
          .map(function (s) {
            return (
              '<figure class="pnc-screen-card" style="margin:0;">' +
              '<img src="' + esc(s.src) + '" alt="' + esc(s.alt || s.title || "Tela real do Web App") + '" class="pnc-screen-img" width="600" height="1298" loading="eager" decoding="async" />' +
              '<figcaption class="pnc-screen-meta">' +
              '<div style="font-size:13px;font-weight:800;color:var(--sage-dark);line-height:1.25;">' + esc(s.title || "") + "</div>" +
              (s.caption ? '<div style="font-size:11.5px;color:var(--ink-muted);margin-top:3px;line-height:1.35;">' + esc(s.caption) + "</div>" : "") +
              "</figcaption></figure>"
            );
          })
          .join("") +
        "</div></div>"
      );
    }

    return "";
  }

  // TELA 38 — Showcase do App (100% fiel ao app publicado: movimentos ilustrados + cronômetro 07:00 + voz guiada + entrega por e-mail)
  function renderStep38AppShowcase() {
    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge pnc-badge-coral">📱 Simples de abrir no celular</span></div>' +
      '<h1 class="pnc-title">Se você abre um e-mail no celular, você abre o <span class="hl-sage">aplicativo</span></h1>' +
      '<p class="pnc-sub">O link de acesso chega no e-mail da compra — toque no Dia 1, aperte o play e acompanhe os <strong>movimentos ilustrados com cronômetro de 07:00 e voz guiada</strong>.</p>' +
      renderAppPreviewHtml([0, 1, 2]) +
      '<div class="pnc-card pnc-card-sand" style="margin-bottom:16px;">' +
      '<ul class="pnc-list">' +
      '<li><span class="pnc-list-ico">⏱️</span><span><strong>21 dias principais + 9 sessões extras</strong> (30 treinos de 7 min no app) com movimentos ilustrados, cronômetro de 07:00 e voz guiada</span></li>' +
      '<li><span class="pnc-list-ico">🛡️</span><span>Seletor de adaptação se o joelho, a lombar ou o ombro reclamar</span></li>' +
      '<li><span class="pnc-list-ico">📈</span><span>Registro de progresso dia a dia + suporte humano por e-mail</span></li>' +
      "</ul></div>" +
      '<button type="button" class="pnc-btn pnc-btn-cta" id="btn-next">VER MEU PLANO PRONTO →</button>' +
      "</section>";

    document.getElementById("btn-next").addEventListener("click", function () {
      TRACK.track("QuizComplete", {
        t1_variant: document.documentElement.getAttribute("data-t1") || "a",
      });
      goToStep(39);
    });
  }

  // =========================================================================
  // TELA 39 — VSL 9:16 + DELAY 309s (05:09) + COPY OFICIAL PÓS-DELAY (SEÇÃO 3)
  // =========================================================================

  function launchConfetti() {
    if (prefersReducedMotion()) return;
    var canvas = document.createElement("canvas");
    canvas.className = "pnc-confetti-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);

    var ctx = canvas.getContext("2d");
    if (!ctx) {
      canvas.remove();
      return;
    }

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = window.innerWidth;
    var h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    var palette = ["#2F5D50", "#D96B52", "#E5B94C", "#1B874B", "#FAF7F4", "#EFE7DE"];
    var half = w < 500 ? 34 : 48;
    var pieces = [];
    for (var i = 0; i < half * 2; i++) {
      var left = i < half;
      var angle = ((left ? -58 : -122) + (Math.random() - 0.5) * 32) * (Math.PI / 180);
      var speed = Math.min(h * 0.026, 22) + Math.random() * 8;
      pieces.push({
        x: left ? -4 : w + 4,
        y: h + 4,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        lw: 6 + Math.random() * 6,
        lh: 3 + Math.random() * 4,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.3,
        wobble: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    }

    var startTime = performance.now();
    var duration = 2600;
    function frame(now) {
      var t = now - startTime;
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = t > duration - 600 ? Math.max(0, (duration - t) / 600) : 1;
      for (var j = 0; j < pieces.length; j++) {
        var p = pieces[j];
        p.vy = Math.min(3.5, p.vy + 0.32);
        p.vx *= 0.985;
        p.wobble += 0.12;
        p.x += p.vx + Math.sin(p.wobble) * 0.6;
        p.y += p.vy;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.abs(Math.cos(p.wobble)) * 0.8 + 0.2);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.lw / 2, -p.lh / 2, p.lw, p.lh);
        ctx.restore();
      }
      if (t < duration) {
        var rid = requestAnimationFrame(frame);
        activeTimers.push({ type: "raf", id: rid });
      } else {
        canvas.remove();
      }
    }
    var rid0 = requestAnimationFrame(frame);
    activeTimers.push({ type: "raf", id: rid0 });
  }

  function renderOfferSectionHtml() {
    var pr = CFG.pricing || { studioMonthlyAnchor: 400, studioYearlyAnchor: 4800, frontPrice: 37.9, guaranteeDays: 30 };

    var mainComplaint = (state.complaints && state.complaints[0]) || "Mobilidade, firmeza e bem-estar";
    var chosenRegions = (state.bodyRegions && state.bodyRegions.length) ? state.bodyRegions.join(", ") : "Barriga, Postura e Firmeza";
    var hasNoPain = hasNoPainSelected();
    var painCardText = hasNoPain
      ? "Protocolo completo sem restrições articulares"
      : (state.painAreas || []).join(", ") + " → ative a versão adaptada no app";

    var showHormonal = hasHormonalSignals();
    var profileClosing = showHormonal
      ? "Os sinais que você marcou podem estar ligados à queda hormonal e ao cortisol alto. No app, você começa no Dia 1 acordando as fibras profundas, escolhendo seu ritmo e ativando adaptações para joelho, lombar ou ombro se precisar."
      : "No app, você começa no Dia 1 despertando e fortalecendo as fibras profundas em 7 minutos por dia, escolhendo seu ritmo e ativando adaptações para joelho, lombar ou ombro sempre que precisar.";

    var minSafe = minSafeGoalWeight(state.heightCm);
    var safeGoal =
      state.goalWeightKg != null
        ? Math.max(minSafe, Number(state.goalWeightKg))
        : computeSuggestedGoal(state.weightKg, state.heightCm);

    var testimonials = (CFG.testimonials || []).filter(function (t) { return t && t.quote && t.name; });
    var insideScreens = (CFG.insideAppScreens || []).filter(function (s) { return s && s.src; });
    var proofOrInsideHtml = "";
    if (testimonials.length >= 3) {
      proofOrInsideHtml =
        '<section style="margin-bottom:22px;">' +
        '<h2 class="pnc-title" style="font-size:22px;margin-bottom:12px;">Quem já sentou na cadeira e <span class="hl-sage">começou</span></h2>' +
        '<div style="display:flex;flex-direction:column;gap:12px;">' +
        testimonials
          .map(function (t) {
            return (
              '<div class="pnc-card">' +
              (t.photoUrl ? '<img src="' + esc(t.photoUrl) + '" alt="' + esc(t.name) + '" style="width:100%;border-radius:12px;margin-bottom:10px;object-fit:cover;" loading="lazy" />' : "") +
              '<p style="margin:0 0 8px;font-size:13.5px;font-style:italic;color:var(--ink);">“' + esc(t.quote) + '”</p>' +
              '<div style="font-size:12.5px;font-weight:800;color:var(--sage);">— ' + esc(t.name) + (t.result ? " · " + esc(t.result) : "") + "</div>" +
              "</div>"
            );
          })
          .join("") +
        "</div></section>";
    } else if (insideScreens.length > 0) {
      // Sem clientes reais ainda: exibe telas reais grandes e legíveis do Web App publicado
      proofOrInsideHtml =
        '<section style="margin-bottom:22px;" id="app-por-dentro">' +
        '<div style="text-align:center;"><span class="pnc-badge">📱 Prévia real do entregável</span></div>' +
        '<h2 class="pnc-title" style="font-size:22px;margin-bottom:6px;">Veja o aplicativo <span class="hl-sage">por dentro</span></h2>' +
        '<p class="pnc-sub" style="margin-bottom:14px;">Capturas reais do Web App que você recebe imediatamente no e-mail da compra:</p>' +
        '<div class="pnc-inside-grid">' +
        insideScreens
          .map(function (s) {
            return (
              '<div class="pnc-inside-card">' +
              '<div class="pnc-inside-phone"><img src="' + esc(s.src) + '" alt="' + esc(s.alt || s.title) + '" width="600" height="1298" loading="eager" decoding="async" /></div>' +
              '<div style="text-align:center;">' +
              '<span class="pnc-screen-badge">' + esc(s.badge || "Web App 21D") + "</span>" +
              '<div style="font-family:var(--font-serif);font-size:17px;font-weight:700;color:var(--ink);margin-bottom:4px;">' + esc(s.title) + "</div>" +
              '<p style="margin:0;font-size:12.5px;color:var(--ink-muted);line-height:1.45;">' + esc(s.caption) + "</p>" +
              "</div></div>"
            );
          })
          .join("") +
        "</div></section>";
    }

    return (
      '<div class="pnc-step" id="pnc-offer-unlocked">' +

      // 3.1 Banner de liberação (ZERO âncora fictícia, ZERO cronômetro falso, ZERO vagas falsas)
      '<div class="pnc-offer-banner">' +
      '<div style="font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#FFE08A;">✅ Seu plano está liberado</div>' +
      '<div style="font-family:var(--font-serif);font-size:21px;font-weight:700;margin-top:4px;">Condição especial de lançamento</div>' +
      '<div style="font-size:12.5px;opacity:0.94;margin-top:4px;">1 ano de acesso completo por <strong>' + formatBRL(pr.frontPrice) + "</strong> (menos de R$ 0,11 por dia). Pagamento único.</div>" +
      "</div>" +

      // 3.2 CTA 1 · Topo
      '<div class="pnc-price-card" id="oferta">' +
      '<div style="text-align:center;">' +
      '<h2 class="pnc-title" style="font-size:21px;margin-bottom:6px;">Seu desafio de 21 dias está pronto. <span class="hl-sage">Falta só você sentar.</span></h2>' +
      '<p class="pnc-sub" style="margin-bottom:12px;font-size:13px;">7 minutos por dia, sentada ou apoiada. Sem deitar no chão, sem impacto e sem pagar R$ 400 por mês em estúdio.</p>' +
      "</div>" +
      '<div class="pnc-price-box">' +
      '<span class="pnc-price-tag-left">🏆 1 ano de acesso</span>' +
      '<span class="pnc-price-tag-right">✨ Lançamento</span>' +
      '<div style="font-size:12px;font-weight:700;color:#EFE7DE;opacity:0.92;margin-bottom:4px;">Estúdio de Pilates: R$ 400/mês (R$ 4.800/ano)</div>' +
      '<div class="pnc-price-main">' + formatBRL(pr.frontPrice) + "</div>" +
      '<div style="font-size:12.5px;font-weight:700;color:#FAF7F4;line-height:1.4;">Condição especial de lançamento · 1 ano de acesso completo por ' + formatBRL(pr.frontPrice) + " (menos de R$ 0,11 por dia)</div>" +
      '<div class="pnc-pix-pill">⚡ Pagamento único no Pix ou cartão · liberação imediata</div>' +
      "</div>" +
      '<button type="button" class="pnc-btn pnc-btn-cta" data-checkout-pos="top">QUERO COMEÇAR MEU DIA 1 AGORA →</button>' +
      '<p style="margin:10px 0 0;text-align:center;font-size:11.5px;color:var(--ink-muted);font-weight:600;">🔒 Pix ou cartão pela Cakto · Acesso imediato no e-mail da compra · 30 dias de garantia</p>' +
      "</div>" +

      // ANTES E DEPOIS UNIFICADO 50/50 (1 ÚNICO CARD CRIATIVO com foto real WebP, sem selo "21 Dias")
      '<section class="pnc-ba-card" aria-label="Comparativo Antes e Depois">' +
      '<div class="pnc-ba-media">' +
      '<img src="./assets/photos/before-after-50-50.webp" alt="Comparativo ilustrativo antes e depois na mesma cadeira" width="960" height="540" loading="eager" decoding="async" />' +
      '<span class="pnc-ba-badge is-before">Antes</span>' +
      '<span class="pnc-ba-badge is-after"><span class="pnc-dot pnc-dot-green"></span>Depois · Com constância</span>' +
      '<span class="pnc-ba-divider-knob" aria-hidden="true">‹ ›</span>' +
      "</div>" +
      '<div class="pnc-ba-rows">' +
      '<div class="pnc-ba-row"><span class="pnc-ba-old">Barriga travada e cansaço</span><span class="pnc-ba-arrow">→</span><span class="pnc-ba-new">Fibras profundas ativas</span></div>' +
      '<div class="pnc-ba-row"><span class="pnc-ba-old">Joelho reclamando e rigidez</span><span class="pnc-ba-arrow">→</span><span class="pnc-ba-new">Versão adaptada na cadeira</span></div>' +
      '<div class="pnc-ba-row"><span class="pnc-ba-old">Sem tempo para academia</span><span class="pnc-ba-arrow">→</span><span class="pnc-ba-new">Apenas 7 minutos na sala</span></div>' +
      "</div>" +
      '<div class="pnc-ba-caption">Imagem ilustrativa da proposta do método. Resultados variam de pessoa para pessoa.</div>' +
      "</section>" +

      // 3.3 Resumo do perfil ("O que as suas respostas mostraram")
      '<section style="margin-bottom:20px;">' +
      '<h2 class="pnc-title" style="font-size:21px;margin-bottom:10px;">O que as suas <span class="hl-sage">respostas mostraram</span></h2>' +
      '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;">' +
      '<div class="pnc-card" style="padding:12px;"><div style="font-size:11px;font-weight:800;color:var(--sage);text-transform:uppercase;">Seu momento</div><div style="font-size:12.5px;color:var(--ink);margin-top:4px;line-height:1.4;"><strong>' + state.exactAge + ' anos</strong> · ' + state.weightKg + ' kg hoje · referência: <strong>' + safeGoal + ' kg</strong></div></div>' +
      '<div class="pnc-card" style="padding:12px;"><div style="font-size:11px;font-weight:800;color:var(--coral-dark);text-transform:uppercase;">O que mais incomoda</div><div style="font-size:12.5px;color:var(--ink);margin-top:4px;line-height:1.4;">' + esc(mainComplaint) + "</div></div>" +
      '<div class="pnc-card" style="padding:12px;"><div style="font-size:11px;font-weight:800;color:var(--sage);text-transform:uppercase;">Onde quer ver mudança</div><div style="font-size:12.5px;color:var(--ink);margin-top:4px;line-height:1.4;">' + esc(chosenRegions) + "</div></div>" +
      '<div class="pnc-card" style="padding:12px;"><div style="font-size:11px;font-weight:800;color:var(--sage);text-transform:uppercase;">Área para proteger</div><div style="font-size:12.5px;color:var(--ink);margin-top:4px;line-height:1.4;">' + esc(painCardText) + "</div></div>" +
      "</div>" +
      '<div class="pnc-card pnc-card-sage" style="margin-top:10px;padding:12px 14px;font-size:13px;line-height:1.48;color:var(--sage-dark);font-weight:600;">' + esc(profileClosing) + "</div>" +
      '<p style="margin:6px 0 0;text-align:center;font-size:11px;color:var(--ink-soft);">Este teste é educativo e não substitui avaliação médica.</p>' +
      "</section>" +

      // 3.4 Como funciona ("Senta, aperta o play e pronto")
      '<section style="margin-bottom:20px;">' +
      '<h2 class="pnc-title" style="font-size:21px;margin-bottom:10px;">Senta, aperta o play <span class="hl">e pronto</span></h2>' +
      '<div class="pnc-how-steps">' +
      '<div class="pnc-how-item"><span class="pnc-how-num">1</span><div><strong style="font-size:14px;">Abra o app.</strong><div style="font-size:12.5px;color:var(--ink-muted);margin-top:2px;">O link chega no e-mail da compra logo após a confirmação na Cakto.</div></div></div>' +
      '<div class="pnc-how-item"><span class="pnc-how-num">2</span><div><strong style="font-size:14px;">Faça os 7 minutos.</strong><div style="font-size:12.5px;color:var(--ink-muted);margin-top:2px;">Movimentos ilustrados na tela, cronômetro de 07:00 e voz guiada passo a passo.</div></div></div>' +
      '<div class="pnc-how-item"><span class="pnc-how-num">3</span><div><strong style="font-size:14px;">Marque o dia.</strong><div style="font-size:12.5px;color:var(--ink-muted);margin-top:2px;">Seu progresso fica salvo na trilha, do Dia 1 ao Dia 21.</div></div></div>' +
      "</div>" +
      renderAppPreviewHtml([0, 4, 5]) +
      "</section>" +

      // 3.5 Stack visual ("Tudo o que você recebe hoje" + Capa Oficial + 3 Bônus)
      '<section style="margin-bottom:20px;">' +
      '<h2 class="pnc-title" style="font-size:21px;margin-bottom:12px;">Tudo o que você <span class="hl-sage">recebe hoje</span></h2>' +
      (CFG.coverUrl
        ? '<div class="pnc-card" style="padding:10px;margin-bottom:12px;text-align:center;"><img src="' + esc(CFG.coverUrl) + '" alt="Capa oficial Pilates na Cadeira 21D" width="640" height="800" style="width:100%;max-width:260px;height:auto;margin:0 auto;border-radius:14px;" loading="eager" decoding="async" /></div>'
        : "") +
      '<div class="pnc-card pnc-card-sage" style="margin-bottom:14px;">' +
      '<ul class="pnc-list">' +
      '<li><span class="pnc-list-ico">✓</span><span><strong>App Pilates na Cadeira 21D, 1 ano de acesso:</strong> 21 dias principais + 9 sessões extras (30 treinos de 7 min no app), com movimentos ilustrados, cronômetro de 07:00 e voz guiada.</span></li>' +
      '<li><span class="pnc-list-ico">✓</span><span><strong>Movimentos adaptados:</strong> versões para quem sente o joelho, a lombar ou o ombro.</span></li>' +
      '<li><span class="pnc-list-ico">✓</span><span><strong>Registro de progresso:</strong> você vê cada dia concluído e não perde o fio.</span></li>' +
      '<li><span class="pnc-list-ico">✓</span><span><strong>Suporte por e-mail:</strong> travou em alguma coisa? É só responder ou escrever para o nosso suporte.</span></li>' +
      "</ul></div>" +
      '<div class="pnc-bonus-list">' +
      DATA.bonuses
        .map(function (b) {
          return (
            '<div class="pnc-bonus-card">' +
            '<img src="' + b.img + '" alt="' + esc(b.title) + '" class="pnc-bonus-thumb" width="180" height="140" loading="eager" decoding="async" />' +
            '<div style="flex:1;min-width:0;">' +
            '<div style="font-size:10.5px;font-weight:800;color:var(--coral-dark);letter-spacing:0.04em;">' + esc(b.badge) + "</div>" +
            '<div style="font-size:14px;font-weight:800;color:var(--ink);margin:2px 0 3px;">' + esc(b.title) + "</div>" +
            '<div style="font-size:12px;color:var(--ink-muted);line-height:1.38;">' + esc(b.desc) + "</div>" +
            "</div></div>"
          );
        })
        .join("") +
      "</div></section>" +

      // 3.6 CTA 2 · Meio (Comparativo Estúdio vs Cadeira)
      '<section class="pnc-price-card" style="margin-bottom:22px;">' +
      '<h2 class="pnc-title" style="font-size:20px;margin-bottom:6px;">Um ano na sua cadeira custa <span class="hl">menos que um mês</span> de estúdio</h2>' +
      '<table class="pnc-table">' +
      '<thead><tr><th>Comparativo</th><th>Estúdio</th><th>Cadeira 21D</th></tr></thead>' +
      "<tbody>" +
      '<tr><td>Preço</td><td>R$ 400/mês</td><td>R$ 37,90 uma vez</td></tr>' +
      '<tr><td>Em 1 ano</td><td>R$ 4.800</td><td>R$ 37,90</td></tr>' +
      '<tr><td>Tempo/dia</td><td>Sessão + trânsito</td><td>7 minutos</td></tr>' +
      '<tr><td>Onde</td><td>Hora marcada</td><td>Na sua sala</td></tr>' +
      "</tbody></table>" +
      '<p style="margin:0 0 14px;text-align:center;font-size:11px;color:var(--ink-soft);">Comparação com mensalidade de R$ 400. O valor varia por cidade e estúdio.</p>' +
      '<button type="button" class="pnc-btn pnc-btn-cta" data-checkout-pos="middle">QUERO MEU ACESSO DE 1 ANO POR R$ 37,90</button>' +
      '<p style="margin:8px 0 0;text-align:center;font-size:12px;color:var(--ink-muted);font-weight:700;">Pagamento único. Sem mensalidade.</p>' +
      "</section>" +

      // 3.7 Veja o aplicativo por dentro (ou depoimentos reais quando >= 3)
      proofOrInsideHtml +

      // 3.8 Garantia (copy alinhada à entrega e suporte por e-mail)
      '<section class="pnc-card" style="text-align:center;margin-bottom:22px;padding:20px 16px;">' +
      '<img src="./assets/illustrations/selo-garantia-30d.svg" alt="Selo de 30 dias de garantia incondicional" width="128" height="128" style="width:120px;height:120px;margin:0 auto 12px;" loading="eager" decoding="async" />' +
      '<div style="font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:var(--coral-dark);margin-bottom:4px;">30 dias de garantia incondicional</div>' +
      '<h3 style="margin:0 0 8px;font-family:var(--font-serif);font-size:21px;color:var(--sage);">Faça o desafio inteiro. Depois você decide.</h3>' +
      '<p style="margin:0;font-size:13.5px;line-height:1.55;color:var(--ink-muted);">São <strong>21 dias de desafio e 30 dias de garantia</strong>. Você termina tudo e ainda sobram 9 dias para pensar. Se não gostar de qualquer coisa, mande 1 e-mail para o nosso suporte e devolvemos 100% do seu dinheiro. O risco é todo nosso.</p>' +
      "</section>" +

      // 3.9 8 Perguntas Frequentes literais
      '<section style="margin-bottom:22px;">' +
      '<h2 class="pnc-title" style="font-size:22px;margin-bottom:14px;">Perguntas <span class="hl-sage">frequentes</span></h2>' +
      '<div class="pnc-faq-list">' +
      DATA.faqs
        .map(function (f) {
          return (
            '<details class="pnc-faq-item">' +
            '<summary><span>' + esc(f.q) + '</span><span class="pnc-faq-plus" aria-hidden="true">+</span></summary>' +
            '<div class="pnc-faq-body">' + esc(f.a) + "</div>" +
            "</details>"
          );
        })
        .join("") +
      "</div></section>" +

      // 3.10 CTA 3 · Final
      '<section class="pnc-price-card" style="text-align:center;margin-bottom:10px;">' +
      '<h2 class="pnc-title" style="font-size:21px;margin-bottom:6px;">Daqui a 21 dias, você vai querer <span class="hl-sage">ter começado hoje</span></h2>' +
      '<p class="pnc-sub" style="margin-bottom:12px;">São 7 minutos. A cadeira você já tem. O risco fica com a gente por 30 dias.</p>' +
      '<div style="margin-bottom:14px;padding:12px;border-radius:14px;background:var(--sand);font-size:15px;font-weight:800;color:var(--ink);">' +
      '<div style="font-size:11.5px;font-weight:800;color:var(--coral-dark);text-transform:uppercase;letter-spacing:0.04em;">Condição especial de lançamento</div>' +
      '<span style="color:var(--sage);font-size:22px;">' + formatBRL(pr.frontPrice) + '</span>' +
      '<div style="font-size:12px;color:var(--ink-muted);font-weight:600;margin-top:2px;">1 ano de acesso completo (menos de R$ 0,11 por dia) · pagamento único</div>' +
      "</div>" +
      '<button type="button" class="pnc-btn pnc-btn-cta" data-checkout-pos="bottom">QUERO COMEÇAR MEU DIA 1 AGORA →</button>' +
      '<p style="margin:12px 0 0;font-size:11px;line-height:1.5;color:var(--ink-soft);">Conteúdo educativo de atividade física e bem-estar. Não substitui consulta, diagnóstico ou tratamento médico. Não interrompa medicamentos sem orientação. Os resultados variam de pessoa para pessoa.</p>' +
      "</section>" +
      "</div>"
    );
  }

  function renderStep39VslOffer() {
    var vslCfg = CFG.vsl || { delaySeconds: 327, durationSeconds: 490, fakeBarAlpha: 2.0 };
    var delaySec = Number(vslCfg.delaySeconds) || 327;
    var durSec = Number(vslCfg.durationSeconds) || 490;
    var alpha = Number(vslCfg.fakeBarAlpha) || 2.0;

    // Limpa chave antiga persistida em localStorage para destravar navegadores de preview
    try {
      localStorage.removeItem(LEGACY_OFFER_KEY);
    } catch (_) {}

    var qs = new URLSearchParams(window.location.search);
    var revelarParam = qs.get("revelar");
    var isPreviewReveal = revelarParam === "1";
    var unlockedInTabSession = false;
    try {
      unlockedInTabSession = sessionStorage.getItem(OFFER_KEY) === "1";
    } catch (_) {
      unlockedInTabSession = false;
    }
    var alreadyUnlocked = isPreviewReveal || unlockedInTabSession;
    if (revelarParam === "festa") {
      alreadyUnlocked = false;
    }

    var speakerSvg =
      '<svg class="pnc-vsl-svg-sound" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor"></polygon>' +
      '<path class="pnc-wave pnc-wave-1" d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>' +
      '<path class="pnc-wave pnc-wave-2" d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>' +
      "</svg>";
    var playSvg =
      '<svg class="pnc-vsl-svg-play" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
      '<polygon points="6 4 20 12 6 20 6 4"></polygon>' +
      "</svg>";

    var playerInnerHtml = "";
    if (vslCfg.embedUrl) {
      playerInnerHtml =
        '<iframe class="pnc-vsl-iframe" id="pnc-vsl-iframe" src="' + esc(vslCfg.embedUrl) + '" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
    } else if (vslCfg.videoUrl) {
      playerInnerHtml =
        '<video class="pnc-vsl-video" id="pnc-vsl-video" autoplay muted loop playsinline webkit-playsinline preload="auto" poster="' + esc(vslCfg.posterUrl || "") + '">' +
        '<source src="' + esc(vslCfg.videoUrl) + '" type="video/mp4" />' +
        "</video>" +
        (vslCfg.posterUrl
          ? '<img class="pnc-vsl-poster" id="pnc-vsl-poster" src="' + esc(vslCfg.posterUrl) + '" alt="Cláudia Martins apresentando o Pilates na Cadeira 21D" width="540" height="960" decoding="async" fetchpriority="high" />'
          : "") +
        '<div class="pnc-vsl-overlay is-unmute-mode" id="pnc-vsl-overlay">' +
        '<button type="button" class="pnc-vsl-play-btn" id="pnc-vsl-play-btn" aria-label="Toque para ativar o som e recomeçar do início">' +
        '<span class="pnc-vsl-play-kicker" id="pnc-vsl-play-kicker"><span class="pnc-vsl-live-dot"></span>Seu vídeo já começou</span>' +
        '<span class="pnc-vsl-play-circle">' + speakerSvg + playSvg + "</span>" +
        '<span class="pnc-vsl-play-label" id="pnc-vsl-play-label">🔊 TOQUE PARA ATIVAR O SOM</span>' +
        '<span class="pnc-vsl-play-sub" id="pnc-vsl-play-sub">Recomeça do início com áudio</span>' +
        "</button></div>" +
        '<div class="pnc-vsl-fakebar"><div class="pnc-vsl-fakebar-fill" id="pnc-vsl-fakefill"></div></div>';
    } else {
      playerInnerHtml =
        '<img class="pnc-vsl-poster" src="' + esc(vslCfg.posterUrl || "./assets/illustrations/vsl-poster.svg") + '" alt="Apresentação do Pilates na Cadeira 21D" />' +
        '<div class="pnc-vsl-overlay is-unmute-mode" id="pnc-vsl-overlay">' +
        '<button type="button" class="pnc-vsl-play-btn" id="pnc-vsl-play-btn">' +
        '<span class="pnc-vsl-play-kicker"><span class="pnc-vsl-live-dot"></span>Seu vídeo já começou</span>' +
        '<span class="pnc-vsl-play-circle">' + speakerSvg + playSvg + "</span>" +
        '<span class="pnc-vsl-play-label">🔊 TOQUE PARA ATIVAR O SOM</span>' +
        '<span class="pnc-vsl-play-sub">Recomeça do início com áudio</span>' +
        "</button></div>" +
        '<div class="pnc-vsl-fakebar"><div class="pnc-vsl-fakebar-fill" id="pnc-vsl-fakefill"></div></div>';
    }

    appEl.innerHTML =
      '<section class="pnc-step">' +
      '<div style="text-align:center;"><span class="pnc-badge pnc-badge-coral"><span class="pnc-dot"></span>Avaliação concluída' + (state.ageRange ? " · " + esc(state.ageRange) : "") + "</span></div>" +
      '<h1 class="pnc-title" style="margin-bottom:6px;">Seu plano de <span class="hl-sage">Pilates na Cadeira 21D</span> está pronto ✅</h1>' +
      '<p class="pnc-sub" style="margin-bottom:14px;">Assista a este vídeo rápido para entender como acordar suas <strong>fibras profundas</strong> em 7 minutos por dia:</p>' +
      '<div class="pnc-vsl-shell" id="pnc-vsl-shell">' +
      playerInnerHtml +
      "</div>" +
      '<div id="pnc-offer-slot"></div>' +
      "</section>";

    var offerSlot = document.getElementById("pnc-offer-slot");
    var isRevealed = false;
    var floatBtn = null;

    function computeFakeBarPct(elapsedSec) {
      var ratio = Math.max(0, Math.min(1, elapsedSec / durSec));
      var eased = 1 - Math.pow(1 - ratio, alpha);
      return Math.min(99.5, eased * 100);
    }

    function bindOfferInteractions() {
      offerSlot.querySelectorAll("[data-checkout-pos]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var pos = btn.getAttribute("data-checkout-pos");
          TRACK.track("CheckoutClick", { position: pos });
          TRACK.goToCheckout(CFG.checkouts && CFG.checkouts.frontUrl, "front_" + pos);
        });
      });

      offerSlot.querySelectorAll(".pnc-faq-item").forEach(function (det) {
        det.addEventListener("toggle", function () {
          var sym = det.querySelector(".pnc-faq-plus");
          if (sym) sym.textContent = det.open ? "−" : "+";
        });
      });
    }

    function revealOffer(withCelebration, persistUnlock) {
      if (isRevealed) return;
      isRevealed = true;
      offerUnlockedInSession = true;
      if (persistUnlock) {
        try {
          sessionStorage.setItem(OFFER_KEY, "1");
        } catch (_) {}
      }

      // SÓ arma o back-redirect automático (/presente) DEPOIS que a oferta abriu!
      armBackRedirectAfterOffer();

      TRACK.track("OfferUnlocked", { celebration: !!withCelebration });
      offerSlot.innerHTML = renderOfferSectionHtml();
      bindOfferInteractions();

      if (withCelebration) {
        launchConfetti();
        floatBtn = document.createElement("button");
        floatBtn.type = "button";
        floatBtn.className = "pnc-float-unlock";
        floatBtn.innerHTML = 'Seu plano liberou <span class="arrow">↓</span>';
        floatBtn.addEventListener("click", function () {
          var target = document.getElementById("oferta");
          if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
          if (floatBtn) floatBtn.remove();
        });
        document.body.appendChild(floatBtn);

        var targetEl = document.getElementById("oferta");
        if (targetEl && "IntersectionObserver" in window) {
          var obs = new IntersectionObserver(
            function (entries) {
              if (entries[0] && entries[0].isIntersecting) {
                if (floatBtn) floatBtn.remove();
                obs.disconnect();
              }
            },
            { threshold: 0.25 }
          );
          addTimeout(function () { obs.observe(targetEl); }, 450);
        }
      }
    }

    var videoEl = document.getElementById("pnc-vsl-video");
    var posterEl = document.getElementById("pnc-vsl-poster");
    var overlayEl = document.getElementById("pnc-vsl-overlay");
    var playBtn = document.getElementById("pnc-vsl-play-btn");
    var playLabel = document.getElementById("pnc-vsl-play-label");
    var fakeFill = document.getElementById("pnc-vsl-fakefill");
    var soundPill = document.getElementById("pnc-vsl-sound");
    var playerReportedTime = false;
    var vslPlayTracked = false;
    var soundActivated = false;

    if (videoEl) {
      videoEl.defaultMuted = true;
      videoEl.muted = true;
      videoEl.loop = true;
      videoEl.playsInline = true;

      function hidePosterWhenReady() {
        if (posterEl && !videoEl.paused && videoEl.readyState >= 2) {
          posterEl.classList.add("is-hidden");
        }
      }

      function tryMutedAutoplay() {
        if (soundActivated) return;
        videoEl.muted = true;
        videoEl.loop = true;
        try {
          var ap = videoEl.play();
          if (ap && typeof ap.then === "function") {
            ap.then(function () {
              hidePosterWhenReady();
            }).catch(function () {
              // Autoplay bloqueado pelo navegador: mantém o pôster visível e botão pronto para clique
            });
          }
        } catch (_) {}
      }

      function activateSoundFromStart() {
        soundActivated = true;
        videoEl.loop = false;
        videoEl.muted = false;
        videoEl.volume = 1;
        try {
          videoEl.currentTime = 0;
        } catch (_) {}

        if (fakeFill) {
          fakeFill.style.transition = "none";
          fakeFill.style.width = "0%";
          void fakeFill.offsetWidth;
          fakeFill.style.transition = "";
        }

        if (posterEl) posterEl.classList.add("is-hidden");
        if (overlayEl) {
          overlayEl.classList.remove("is-unmute-mode");
          overlayEl.classList.add("is-resume-mode");
          overlayEl.classList.add("is-hidden");
        }
        if (soundPill) soundPill.classList.add("is-hidden");
        if (playLabel) playLabel.textContent = "Continuar assistindo (com som)";
        if (playBtn) playBtn.setAttribute("aria-label", "Continuar assistindo com som");

        var p = videoEl.play();
        if (p && typeof p.catch === "function") {
          p.catch(function () {
            if (overlayEl) overlayEl.classList.remove("is-hidden");
          });
        }

        if (!vslPlayTracked) {
          vslPlayTracked = true;
          TRACK.track("VSLPlay", { mode: "html5_smart_autoplay" });
        }
      }

      function resumeWithSound() {
        videoEl.loop = false;
        videoEl.muted = false;
        var p = videoEl.play();
        if (p && typeof p.catch === "function") {
          p.catch(function () {
            if (overlayEl) overlayEl.classList.remove("is-hidden");
          });
        }
        if (posterEl) posterEl.classList.add("is-hidden");
        if (overlayEl) overlayEl.classList.add("is-hidden");
        if (soundPill) soundPill.classList.add("is-hidden");
      }

      if (overlayEl) {
        overlayEl.addEventListener("click", function () {
          if (!soundActivated) {
            activateSoundFromStart();
          } else {
            resumeWithSound();
          }
        });
      }

      videoEl.addEventListener("playing", function () {
        if (posterEl) posterEl.classList.add("is-hidden");
        if (soundActivated && overlayEl) {
          overlayEl.classList.add("is-hidden");
        }
      });

      videoEl.addEventListener("loadeddata", function () {
        hidePosterWhenReady();
        if (!soundActivated && videoEl.paused) {
          tryMutedAutoplay();
        }
      });

      videoEl.addEventListener("click", function () {
        if (!soundActivated) {
          activateSoundFromStart();
          return;
        }
        if (videoEl.paused) {
          resumeWithSound();
        } else {
          videoEl.pause();
          if (playLabel) playLabel.textContent = "Continuar assistindo (com som)";
          if (overlayEl) {
            overlayEl.classList.remove("is-unmute-mode");
            overlayEl.classList.add("is-resume-mode");
            overlayEl.classList.remove("is-hidden");
          }
        }
      });

      videoEl.addEventListener("timeupdate", function () {
        if (posterEl && !videoEl.paused && videoEl.currentTime > 0) {
          posterEl.classList.add("is-hidden");
        }
        if (!soundActivated || videoEl.muted) return;
        playerReportedTime = true;
        var t = videoEl.currentTime || 0;
        if (fakeFill) fakeFill.style.width = computeFakeBarPct(t) + "%";
        if (t >= delaySec) revealOffer(true, true);
      });

      tryMutedAutoplay();
    } else if (vslCfg.embedUrl) {
      addListener(window, "message", function (ev) {
        var d = ev.data;
        if (!d) return;
        if (d.type === "videoPlay") TRACK.track("VSLPlay", { mode: "embed" });
        if (d.type === "videoTimeUpdate" && d.payload && Number(d.payload.time) >= delaySec) {
          playerReportedTime = true;
          revealOffer(true, true);
        }
      });
    } else if (playBtn) {
      var simSec = 0;
      var simRunning = false;
      playBtn.addEventListener("click", function () {
        if (simRunning) return;
        simRunning = true;
        overlayEl.classList.add("is-hidden");
        TRACK.track("VSLPlay", { mode: "placeholder" });
        addInterval(function () {
          simSec += 1;
          if (fakeFill) fakeFill.style.width = computeFakeBarPct(simSec) + "%";
          if (simSec >= delaySec) revealOffer(true, true);
        }, 1000);
      });
    }

    if (alreadyUnlocked) {
      revealOffer(false, false);
    } else if (revelarParam === "festa") {
      addTimeout(function () { revealOffer(true, false); }, 1200);
    } else if (vslCfg.embedUrl) {
      addTimeout(function () {
        if (!playerReportedTime) revealOffer(true, true);
      }, delaySec * 1000);
    }
  }

  // =========================================================================
  // INICIALIZAÇÃO
  // =========================================================================

  function handleFirstAge(ageVal) {
    state.ageRange = ageVal;
    state.exactAge = defaultAgeForRange(ageVal);
    saveState();
    TRACK.track("QuizStart", {
      t1_variant: document.documentElement.getAttribute("data-t1") || "a",
    });
    goToStep(2);
  }

  window.__pncHandleFirstAge = handleFirstAge;

  backBtn.addEventListener("click", function () {
    if (currentStep > 1 && currentStep < 39) {
      var target = currentStep === 34 ? 32 : currentStep === 37 ? 35 : currentStep - 1;
      if (window.history.state && Number(window.history.state.pncDepth) > 0) {
        window.history.back();
      } else {
        goToStep(target, { replaceHistory: true });
      }
    }
  });

  (function boot() {
    var qs = new URLSearchParams(window.location.search);
    var hasExplicitStep = qs.has("step");
    var requestedStep = parseInt(qs.get("step") || "0", 10);

    if (window.__pncFirstAge) {
      var chosen = window.__pncFirstAge;
      delete window.__pncFirstAge;
      try {
        window.history.replaceState({ pncStep: 1, pncDepth: 0 }, "", window.location.href);
      } catch (_) {}
      handleFirstAge(chosen);
      return;
    }

    var savedStep = 1;
    try {
      var rawStep = parseInt(sessionStorage.getItem(STEP_KEY) || "1", 10);
      if (rawStep >= 2 && rawStep <= DATA.totalSteps) savedStep = rawStep;
    } catch (_) {}

    if (hasExplicitStep && requestedStep >= 2 && requestedStep <= DATA.totalSteps) {
      goToStep(requestedStep, { replaceHistory: true });
    } else if (!hasExplicitStep && savedStep >= 2 && savedStep <= DATA.totalSteps) {
      goToStep(savedStep, { replaceHistory: true });
    } else {
      currentStep = 1;
      try {
        window.history.replaceState({ pncStep: 1, pncDepth: 0 }, "", window.location.href);
      } catch (_) {}
      updateChrome();
      TRACK.track("QuizStep", {
        step: 1,
        step_name: "idade",
        t1_variant: document.documentElement.getAttribute("data-t1") || "a",
      });
    }
  })();
})();
