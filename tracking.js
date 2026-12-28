/**
 * Rastreamento Meta Pixel + Preservação Integral de UTMs + Back-Redirect
 * Pilates na Cadeira 21D · Protocolo Fibras Profundas
 */
(function () {
  var UTM_STORAGE_KEY = "pnc_utms_v1";
  var INTERNAL_PARAMS = {
    step: true,
    revelar: true,
    t1: true,
    volta: true,
    preview: true,
  };

  function captureIncomingParams() {
    var stored = {};
    try {
      var raw = sessionStorage.getItem(UTM_STORAGE_KEY);
      if (raw) stored = JSON.parse(raw) || {};
    } catch (_) {}

    var current = new URLSearchParams(window.location.search);
    var changed = false;
    current.forEach(function (val, key) {
      if (!INTERNAL_PARAMS[key] && val !== "") {
        stored[key] = val;
        changed = true;
      }
    });

    if (changed) {
      try {
        sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(stored));
      } catch (_) {}
    }
    return stored;
  }

  function getSavedParams() {
    var params = captureIncomingParams();
    try {
      var variant = localStorage.getItem("pnc_t1");
      if (variant && !params.t1_variant) {
        params.t1_variant = variant;
      }
    } catch (_) {}
    return params;
  }

  function buildQueryString(extra) {
    var saved = getSavedParams();
    var usp = new URLSearchParams();
    Object.keys(saved).forEach(function (k) {
      if (saved[k] !== undefined && saved[k] !== null && saved[k] !== "") {
        usp.set(k, saved[k]);
      }
    });
    if (extra) {
      Object.keys(extra).forEach(function (k) {
        if (extra[k] !== undefined && extra[k] !== null && extra[k] !== "") {
          usp.set(k, extra[k]);
        }
      });
    }
    return usp.toString();
  }

  function buildCheckoutUrl(rawTemplateUrl, extraParams) {
    var cfg = window.PNC_CONFIG || {};
    var urlStr = rawTemplateUrl || "";
    if (!urlStr || urlStr.indexOf("{{") === 0) {
      // Placeholder ainda não substituído: preserva visível para auditoria e devolve âncora segura
      var qsPlaceholder = buildQueryString(extraParams);
      return urlStr + (qsPlaceholder ? "?" + qsPlaceholder : "");
    }
    try {
      var target = new URL(urlStr, window.location.href);
      var saved = getSavedParams();
      Object.keys(saved).forEach(function (k) {
        if (!target.searchParams.has(k)) {
          target.searchParams.set(k, saved[k]);
        }
      });
      if (extraParams) {
        Object.keys(extraParams).forEach(function (k) {
          target.searchParams.set(k, extraParams[k]);
        });
      }
      if (cfg.offerCode && !target.searchParams.has("src")) {
        target.searchParams.set("src", cfg.offerCode);
      }
      return target.toString();
    } catch (_) {
      return urlStr;
    }
  }

  function initMetaPixel() {
    var cfg = window.PNC_CONFIG || {};
    var pixelId = cfg.tracking && cfg.tracking.metaPixelId;
    if (!pixelId || window.fbq) return;

    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");

    window.fbq("init", pixelId);
    window.fbq("track", "PageView");
  }

  function track(eventName, payload) {
    var cfg = window.PNC_CONFIG || {};
    var data = Object.assign(
      {
        offer_code: cfg.offerCode || "PIL21",
      },
      payload || {}
    );

    if (cfg.tracking && cfg.tracking.debug) {
      console.info("[PNC Track]", eventName, data);
    }

    if (typeof window.fbq === "function") {
      var standardEvents = {
        PageView: true,
        ViewContent: true,
        Lead: true,
        InitiateCheckout: true,
        CompleteRegistration: true,
      };
      if (standardEvents[eventName]) {
        window.fbq("track", eventName, data);
      } else {
        window.fbq("trackCustom", eventName, data);
      }
    }
  }

  function resolvePresentePath() {
    var path = window.location.pathname || "/";
    if (path.indexOf("/presente") !== -1) {
      return path;
    }
    try {
      return new URL("./presente/", window.location.href).pathname;
    } catch (_) {
      var base = path.endsWith("/") ? path : path.replace(/\/[^/]*$/, "/");
      return base + "presente/";
    }
  }

  function goToCheckout(rawUrl, originTag) {
    var finalUrl = buildCheckoutUrl(rawUrl, { origem: originTag || "front" });
    track("InitiateCheckout", {
      origin: originTag || "front",
      currency: "BRL",
      value: originTag === "presente" ? 19.9 : 37.9,
    });

    if (!rawUrl || rawUrl.indexOf("{{") === 0) {
      alert(
        "Link de checkout Cakto pendente de configuração em config.js (" +
          rawUrl +
          ").\n\nURL montada com UTMs:\n" +
          finalUrl
      );
      return;
    }

    // Antes de sair para o checkout externo, prepara o histórico para ?volta=checkout no /presente
    try {
      var qs = buildQueryString({ volta: originTag === "presente" ? "presente" : "checkout" });
      var backPath = resolvePresentePath() + (qs ? "?" + qs : "");
      window.history.replaceState(null, "", backPath);
    } catch (_) {}

    window.location.href = finalUrl;
  }

  captureIncomingParams();
  initMetaPixel();

  window.PNCTrack = {
    track: track,
    getSavedParams: getSavedParams,
    buildQueryString: buildQueryString,
    buildCheckoutUrl: buildCheckoutUrl,
    resolvePresentePath: resolvePresentePath,
    goToCheckout: goToCheckout,
  };
})();
