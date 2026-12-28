/**
 * Rota /presente — Copy oficial sincronizada com a Seção 5 de vsl-e-fechamento-pilates-na-cadeira.md
 * Suporta ?volta=checkout (3 botões + suporte por e-mail), caixa 3D sálvia com laço coral,
 * confetes e preço caindo de R$ 37,90 para R$ 19,90 (sem cronômetro falso).
 */
(function () {
  var CFG = window.PNC_CONFIG || {};
  var TRACK = window.PNCTrack || {
    track: function () {},
    goToCheckout: function () {},
  };

  var root = document.getElementById("pnc-gift-root");
  var pr = CFG.pricing || { frontPrice: 37.9, backPrice: 19.9, accessLabel: "1 ano de acesso", guaranteeDays: 30 };
  var oldPrice = Number(pr.frontPrice) || 37.9;
  var newPrice = Number(pr.backPrice) || 19.9;
  var savings = oldPrice - newPrice;
  var pctOff = Math.round((savings / oldPrice) * 100);

  function formatBRL(v) {
    return Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function burstConfetti() {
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

    // Confetes em coral, areia e sálvia conforme direção visual oficial
    var colors = ["#D96B52", "#EFE7DE", "#E2D5C7", "#2F5D50", "#E5B94C", "#FAF7F4"];
    var parts = [];
    for (var i = 0; i < 72; i++) {
      var ang = (i / 72) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      var spd = 7 + Math.random() * 14;
      parts.push({
        x: w / 2,
        y: h * 0.42,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 6,
        lw: 6 + Math.random() * 6,
        lh: 3 + Math.random() * 4,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.32,
        color: colors[i % colors.length],
      });
    }

    var start = performance.now();
    var dur = 2400;
    function tick(now) {
      var elapsed = now - start;
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = elapsed > dur - 550 ? Math.max(0, (dur - elapsed) / 550) : 1;
      for (var j = 0; j < parts.length; j++) {
        var p = parts[j];
        p.vy += 0.35;
        p.vx *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.lw / 2, -p.lh / 2, p.lw, p.lh);
        ctx.restore();
      }
      if (elapsed < dur) requestAnimationFrame(tick);
      else canvas.remove();
    }
    requestAnimationFrame(tick);
  }

  function animatePriceDrop(el, fromVal, toVal) {
    if (!el) return;
    if (prefersReducedMotion()) {
      el.textContent = toVal.toFixed(2).replace(".", ",");
      return;
    }
    var start = performance.now();
    var dur = 1150;
    function step(now) {
      var t = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - t, 3);
      var current = fromVal + (toVal - fromVal) * eased;
      el.textContent = current.toFixed(2).replace(".", ",");
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // Tela 1 · ?volta=checkout
  function renderVoltaCheckout() {
    TRACK.track("BackRedirectView", { mode: "volta_checkout" });
    var email = (CFG.legal && CFG.legal.supportEmail) || "suporte@pilatesnacadeira21d.com.br";
    root.innerHTML =
      '<section class="pnc-step pnc-card" style="padding:24px 18px;text-align:center;margin-top:14px;">' +
      '<div class="pnc-badge pnc-badge-coral">💬 Antes de fechar</div>' +
      '<h1 class="pnc-title" style="margin-top:4px;">Seu plano ficou <span class="hl-sage">esperando por você</span></h1>' +
      '<p class="pnc-sub">Você chegou até o pagamento e parou. Aconteceu alguma coisa?</p>' +
      '<div style="display:flex;flex-direction:column;gap:10px;">' +
      '<button type="button" class="pnc-btn pnc-btn-cta" id="btn-finish-now">Quero finalizar agora →</button>' +
      '<button type="button" class="pnc-btn pnc-btn-outline" id="btn-not-sure">Ainda não tenho certeza</button>' +
      '<button type="button" id="btn-already-bought" style="margin-top:4px;font-size:13.5px;font-weight:700;color:var(--sage);text-decoration:underline;padding:6px;">Já comprei</button>' +
      "</div>" +
      '<p style="margin:16px 0 0;font-size:12px;color:var(--ink-muted);">Pagou por Pix e não recebeu? <a href="mailto:' + email + '" style="font-weight:700;color:var(--sage);text-decoration:underline;">Fale com o suporte por e-mail</a></p>' +
      "</section>";

    document.getElementById("btn-finish-now").addEventListener("click", function () {
      TRACK.track("BackVoltaAction", { action: "finalizar_agora" });
      TRACK.goToCheckout(CFG.checkouts && CFG.checkouts.frontUrl, "volta_checkout");
    });

    document.getElementById("btn-not-sure").addEventListener("click", function () {
      TRACK.track("BackVoltaAction", { action: "ainda_nao_tenho_certeza" });
      renderClosedBox();
    });

    document.getElementById("btn-already-bought").addEventListener("click", function () {
      TRACK.track("BackVoltaAction", { action: "ja_comprei" });
      renderAlreadyBought();
    });
  }

  function renderAlreadyBought() {
    var appUrl = (CFG.checkouts && CFG.checkouts.appUrl) || "https://nypeeh.github.io/pilates-na-cadeira/";
    root.innerHTML =
      '<section class="pnc-step pnc-card" style="padding:24px 18px;text-align:center;margin-top:14px;">' +
      '<div style="font-size:48px;margin-bottom:8px;">🌿</div>' +
      '<h1 class="pnc-title">Que bom, seja bem-vinda!</h1>' +
      '<p class="pnc-sub">Assim que o pagamento é confirmado na Cakto, o seu acesso chega no <strong>e-mail que você usou na compra</strong>.</p>' +
      '<div class="pnc-card pnc-card-sand" style="margin-bottom:16px;font-size:12.5px;font-weight:600;color:var(--ink);">📩 Confira também a caixa de spam e promoções.</div>' +
      '<button type="button" class="pnc-btn pnc-btn-primary" id="btn-open-app">Acessar o aplicativo →</button>' +
      '<p style="margin:10px 0 0;font-size:12px;color:var(--ink-soft);">Entre com o e-mail que você usou na compra.</p>' +
      "</section>";

    document.getElementById("btn-open-app").addEventListener("click", function () {
      window.location.href = appUrl;
    });
  }

  // Tela 2 · Caixa 3D fechada (sálvia com laço coral)
  function renderClosedBox() {
    TRACK.track("BackRedirectView", { mode: "gift_closed" });
    root.innerHTML =
      '<section class="pnc-step" style="text-align:center;margin-top:6px;">' +
      '<span class="pnc-badge pnc-badge-coral">🎁 Espere só um instante</span>' +
      '<h1 class="pnc-title" style="font-size:27px;">Você ia embora sem abrir o seu <span class="hl">presente</span></h1>' +
      '<p class="pnc-sub" style="margin-bottom:4px;">Você respondeu o teste inteiro e viu o seu plano. Tem uma coisa nesta caixa para facilitar o seu primeiro passo.</p>' +
      '<button type="button" class="gift-box-btn" id="gift-box-trigger" aria-label="Abrir meu presente">' +
      '<span class="gift-rays" aria-hidden="true"></span>' +
      '<span class="gift-glow" aria-hidden="true"></span>' +
      '<span class="gift-box-wrap" aria-hidden="true">' +
      '<span class="gift-base"><span class="gift-ribbon-v"></span></span>' +
      '<span class="gift-lid-wrap">' +
      '<span class="gift-bow"><span class="gift-bow-l"></span><span class="gift-bow-r"></span><span class="gift-bow-knot"></span></span>' +
      '<span class="gift-lid"><span class="gift-ribbon-v"></span></span>' +
      "</span></span></button>" +
      '<button type="button" class="pnc-btn pnc-btn-coral" id="gift-open-btn" style="margin-top:8px;">🎁 ABRIR MEU PRESENTE</button>' +
      '<p style="margin:12px 0 0;"><a href="../index.html?step=39&revelar=1" style="font-size:12px;font-weight:600;color:var(--ink-soft);text-decoration:underline;">Não quero, obrigada</a></p>' +
      "</section>";

    var opening = false;
    function triggerOpen() {
      if (opening) return;
      opening = true;
      TRACK.track("GiftOpened", { from_price: oldPrice, to_price: newPrice });
      var box = document.getElementById("gift-box-trigger");
      if (box) box.classList.add("is-opening");
      window.setTimeout(burstConfetti, 360);
      window.setTimeout(function () {
        renderOpenedGift(true);
      }, prefersReducedMotion() ? 100 : 1200);
    }

    document.getElementById("gift-box-trigger").addEventListener("click", triggerOpen);
    document.getElementById("gift-open-btn").addEventListener("click", triggerOpen);
  }

  // Tela 3 · Presente aberto (copy oficial da Seção 5)
  function renderOpenedGift(animateDrop) {
    root.innerHTML =
      '<section class="pnc-step pnc-card" style="padding:22px 16px;text-align:center;margin-top:10px;border:2px solid var(--coral-border);box-shadow:var(--shadow-lg);">' +
      '<span class="pnc-badge pnc-badge-coral">🎉 Presente liberado</span>' +
      '<h1 class="pnc-title" style="font-size:25px;">Seu plano completo por <span class="hl-sage">' + formatBRL(newPrice) + "</span></h1>" +

      '<div class="pnc-price-box" style="margin-top:10px;">' +
      '<span class="pnc-price-tag-left">🎁 Presente Aplicado</span>' +
      '<span class="pnc-price-tag-right">-' + pctOff + "%</span>" +
      '<div class="pnc-price-old">De ' + formatBRL(oldPrice) + "</div>" +
      '<div class="pnc-price-main" style="font-size:54px;">R$ <span id="gift-price-num">' + (animateDrop ? oldPrice : newPrice).toFixed(2).replace(".", ",") + "</span></div>" +
      '<div style="font-size:12.5px;font-weight:700;color:#FAF7F4;">Você economiza ' + formatBRL(savings) + " (" + pctOff + "% a menos)</div>" +
      '<div class="pnc-pix-pill">Pagamento único · 1 ano de acesso</div>' +
      "</div>" +

      '<p style="margin:0 0 10px;text-align:left;font-size:13.5px;font-weight:800;color:var(--sage-dark);">É o mesmo plano, sem nada a menos:</p>' +
      '<ul class="pnc-list" style="text-align:left;margin-bottom:18px;">' +
      '<li><span class="pnc-list-ico">✓</span><span>App Pilates na Cadeira 21D: 21 dias principais + 9 sessões extras (30 treinos de 7 min), movimentos ilustrados, cronômetro 07:00 e voz guiada</span></li>' +
      '<li><span class="pnc-list-ico">✓</span><span>Movimentos adaptados para joelho, lombar e ombro</span></li>' +
      '<li><span class="pnc-list-ico">✓</span><span>Guia de Chás &amp; Receitas Anti-Inchaço</span></li>' +
      '<li><span class="pnc-list-ico">✓</span><span>Ritual do Sono Hormonal &amp; Anti-Cortisol</span></li>' +
      '<li><span class="pnc-list-ico">✓</span><span>Treino Express de 5 Minutos</span></li>' +
      '<li><span class="pnc-list-ico">✓</span><span>30 dias de garantia: não gostou, devolvemos os ' + formatBRL(newPrice) + "</span></li>" +
      "</ul>" +

      '<button type="button" class="pnc-btn pnc-btn-cta" id="btn-gift-checkout">QUERO MEU PRESENTE POR ' + formatBRL(newPrice) + "</button>" +
      '<p style="margin:10px 0 0;font-size:11.5px;color:var(--ink-muted);font-weight:600;">🔒 Pix ou cartão pela Cakto · Acesso imediato no e-mail da compra</p>' +
      '<p style="margin:14px 0 0;font-size:13px;line-height:1.48;color:var(--ink);font-weight:600;padding:12px;border-radius:14px;background:var(--sand);">Se era o preço que segurava, não segura mais. Hoje são 7 minutos. Amanhã você já está no Dia 2.</p>' +

      // Três dúvidas rápidas abaixo do botão
      '<div style="margin-top:16px;text-align:left;display:flex;flex-direction:column;gap:8px;">' +
      '<div class="pnc-card" style="padding:11px 13px;"><strong style="font-size:12.5px;color:var(--sage-dark);">É a versão completa?</strong><div style="font-size:12.5px;color:var(--ink-muted);margin-top:2px;">Sim. Mesmo app, mesmos bônus, mesma garantia.</div></div>' +
      '<div class="pnc-card" style="padding:11px 13px;"><strong style="font-size:12.5px;color:var(--sage-dark);">Vão me cobrar de novo depois?</strong><div style="font-size:12.5px;color:var(--ink-muted);margin-top:2px;">Não. São ' + formatBRL(newPrice) + " uma única vez.</div></div>" +
      '<div class="pnc-card" style="padding:11px 13px;"><strong style="font-size:12.5px;color:var(--sage-dark);">E o meu joelho?</strong><div style="font-size:12.5px;color:var(--ink-muted);margin-top:2px;">Você treina sentada ou apoiada na cadeira, com versões adaptadas.</div></div>' +
      "</div>" +
      "</section>";

    if (animateDrop) {
      window.setTimeout(function () {
        animatePriceDrop(document.getElementById("gift-price-num"), oldPrice, newPrice);
      }, 280);
    }

    document.getElementById("btn-gift-checkout").addEventListener("click", function () {
      TRACK.track("BackCheckoutClick", { value: newPrice, currency: "BRL" });
      TRACK.goToCheckout(CFG.checkouts && CFG.checkouts.backUrl, "presente");
    });
  }

  var volta = new URLSearchParams(window.location.search).get("volta");
  if (volta === "checkout") {
    renderVoltaCheckout();
  } else if (volta === "presente") {
    renderOpenedGift(false);
  } else {
    renderClosedBox();
  }
})();
