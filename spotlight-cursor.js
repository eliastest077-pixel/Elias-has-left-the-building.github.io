/**
 * SpotlightCursor — Modular Drop-In Vanilla JS Controller
 *
 * Two-part cursor:
 *  1) Sharp center dot (#F5EFE6) tracking pointer directly (1:1)
 *  2) Soft radial spotlight glow tracking pointer with smooth requestAnimationFrame lerp
 *
 * Usage:
 *   Add `data-cursor="READ"`, `data-cursor="OPEN"`, `data-cursor="DRAG"`, etc.
 *   to any HTML element, and call `SpotlightCursor.init()`.
 */
(function (global) {
  "use strict";

  /* ========================================================================
     1. CONFIGURATION — Tweak colors, sizes, glow strength, and lerp speed
     ======================================================================== */
  const SPOTLIGHT_CURSOR_CONFIG = {
    colors: {
      dot: "#F5EFE6",
      ringBorder: "rgba(245, 239, 230, 0.78)",
      ringBg: "rgba(245, 239, 230, 0.06)",
      pillBg: "rgba(18, 15, 11, 0.88)",
      pillBorder: "rgba(245, 239, 230, 0.44)",
      pillText: "#F5EFE6",
      glowInner: "rgba(232, 126, 48, 0.34)",
      glowMid: "rgba(204, 92, 28, 0.22)",
      glowOuter: "rgba(136, 52, 16, 0.09)",
    },
    sizes: {
      dot: 7,          // px — crisp click dot (6-8px recommended)
      ring: 36,        // px — thin ring diameter on generic hover
      spotlight: 310,  // px — soft radial spotlight width (220-320px recommended)
      pillHeight: 28,  // px — badge height when showing serif label
    },
    glowStrength: {
      idleOpacity: 0.95,
      hoverOpacity: 1.0,
      idleScale: 1.0,
      hoverScale: 1.15,
    },
    lerpSpeed: {
      spotlight: 0.12, // 0.08–0.18: lower = smoother/longer lag, higher = snappier
      dot: 1.0,        // 1.0 = zero lag direct pointer tracking for click accuracy
    },
    selectors: {
      interactive: 'a, button, [role="button"], input[type="button"], input[type="submit"], summary, [data-cursor]',
    },
    labels: {
      fallbackInteractiveMode: "ring", // "ring" | "OPEN" | "READ"
    },
  };

  /* ========================================================================
     2. CONTROLLER IMPLEMENTATION
     ======================================================================== */
  function createController() {
    let glowEl = null;
    let pointerEl = null;
    let labelEl = null;
    let rafId = 0;
    let active = false;
    let visible = false;
    let pressed = false;
    let isDraggingShelf = false;

    let pointerX = -999;
    let pointerY = -999;
    let glowX = -999;
    let glowY = -999;
    let lastTime = performance.now();

    let currentMode = "idle";
    let currentLabel = "";
    let contextResolver = null;
    let config = deepMerge(SPOTLIGHT_CURSOR_CONFIG, {});

    const mqCoarseOrNoHover = window.matchMedia("(hover: none), (pointer: coarse)");
    const mqReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function deepMerge(base, override) {
      const out = {};
      for (const k in base) {
        if (Object.prototype.hasOwnProperty.call(base, k)) {
          if (base[k] && typeof base[k] === "object" && !Array.isArray(base[k])) {
            out[k] = deepMerge(base[k], (override && override[k]) || {});
          } else {
            out[k] = override && k in override ? override[k] : base[k];
          }
        }
      }
      return out;
    }

    function shouldEnable() {
      return !mqCoarseOrNoHover.matches && !mqReducedMotion.matches;
    }

    function applyCssVars() {
      const root = document.documentElement.style;
      root.setProperty("--sc-dot-color", config.colors.dot);
      root.setProperty("--sc-ring-border", config.colors.ringBorder);
      root.setProperty("--sc-ring-bg", config.colors.ringBg);
      root.setProperty("--sc-pill-bg", config.colors.pillBg);
      root.setProperty("--sc-pill-border", config.colors.pillBorder);
      root.setProperty("--sc-pill-text", config.colors.pillText);
      root.setProperty("--sc-glow-inner", config.colors.glowInner);
      root.setProperty("--sc-glow-mid", config.colors.glowMid);
      root.setProperty("--sc-glow-outer", config.colors.glowOuter);
      root.setProperty("--sc-dot-size", config.sizes.dot + "px");
      root.setProperty("--sc-ring-size", config.sizes.ring + "px");
      root.setProperty("--sc-glow-size", config.sizes.spotlight + "px");
      root.setProperty("--sc-pill-height", config.sizes.pillHeight + "px");
      root.setProperty("--sc-glow-opacity-idle", String(config.glowStrength.idleOpacity));
      root.setProperty("--sc-glow-opacity-hover", String(config.glowStrength.hoverOpacity));
      root.setProperty("--sc-glow-scale-idle", String(config.glowStrength.idleScale));
      root.setProperty("--sc-glow-scale-hover", String(config.glowStrength.hoverScale));
    }

    function ensureDom() {
      if (glowEl && pointerEl) return;

      glowEl = document.createElement("div");
      glowEl.className = "sc-glow";
      glowEl.setAttribute("aria-hidden", "true");
      const glowCore = document.createElement("div");
      glowCore.className = "sc-glow-core";
      glowEl.appendChild(glowCore);

      pointerEl = document.createElement("div");
      pointerEl.className = "sc-pointer";
      pointerEl.setAttribute("aria-hidden", "true");
      pointerEl.dataset.mode = "idle";

      const badgeEl = document.createElement("div");
      badgeEl.className = "sc-badge";
      labelEl = document.createElement("span");
      labelEl.className = "sc-label";
      badgeEl.appendChild(labelEl);
      pointerEl.appendChild(badgeEl);

      document.body.appendChild(glowEl);
      document.body.appendChild(pointerEl);
    }

    function setState(next) {
      if (!pointerEl || !glowEl || !labelEl) return;
      const mode = (next && next.mode) || "idle";
      const label = next && next.label ? String(next.label) : "";
      const hover = mode !== "idle";

      if (mode !== currentMode) {
        currentMode = mode;
        pointerEl.dataset.mode = mode;
      }

      if (label !== currentLabel) {
        currentLabel = label;
        labelEl.textContent = label;
      }

      glowEl.classList.toggle("is-hover", hover);
    }

    function resolveDomContext(x, y) {
      if (typeof contextResolver === "function") {
        const custom = contextResolver({
          x,
          y,
          isDraggingShelf,
          element: document.elementFromPoint(x, y),
        });
        if (custom) return custom;
      }

      const el = document.elementFromPoint(x, y);
      if (!el) return { mode: "idle", label: "" };

      // 1. Check explicit data-cursor attribute first
      const explicitTarget = el.closest("[data-cursor]");
      if (explicitTarget) {
        const text = (explicitTarget.getAttribute("data-cursor") || "").trim();
        if (text === "none") return { mode: "idle", label: "" };
        if (text.length > 0) return { mode: "label", label: text };
        return { mode: "ring", label: "" };
      }

      // 2. Check generic clickable elements (buttons, links, roles)
      const interactiveTarget = el.closest(config.selectors.interactive);
      if (interactiveTarget) {
        const fallback = config.labels.fallbackInteractiveMode;
        if (fallback && fallback !== "ring") {
          return { mode: "label", label: fallback };
        }
        return { mode: "ring", label: "" };
      }

      return { mode: "idle", label: "" };
    }

    function show() {
      if (!visible && glowEl && pointerEl) {
        visible = true;
        glowEl.classList.add("is-visible");
        pointerEl.classList.add("is-visible");
      }
    }

    function hide() {
      if (visible && glowEl && pointerEl) {
        visible = false;
        glowEl.classList.remove("is-visible");
        pointerEl.classList.remove("is-visible");
      }
      pressed = false;
      if (glowEl) glowEl.classList.remove("is-pressed");
      if (pointerEl) pointerEl.classList.remove("is-pressed");
    }

    function onPointerMove(e) {
      if (!active) return;
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") {
        hide();
        return;
      }

      pointerX = e.clientX;
      pointerY = e.clientY;

      if (!visible) {
        glowX = pointerX;
        glowY = pointerY;
        show();
      }

      // Direct 1:1 transform on sharp center dot / badge for crisp click accuracy
      if (pointerEl) {
        pointerEl.style.transform = `translate3d(${pointerX.toFixed(2)}px, ${pointerY.toFixed(2)}px, 0)`;
      }
    }

    function onPointerDown(e) {
      if (!active || (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen")) return;
      pressed = true;
      if (glowEl) glowEl.classList.add("is-pressed");
      if (pointerEl) pointerEl.classList.add("is-pressed");
    }

    function onPointerUp() {
      if (!active) return;
      pressed = false;
      if (glowEl) glowEl.classList.remove("is-pressed");
      if (pointerEl) pointerEl.classList.remove("is-pressed");
    }

    function onDocumentLeave() {
      hide();
    }

    function tick(now) {
      if (!active) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (visible && glowEl) {
        // Frame-rate normalized lerp so lag feels identical at 60Hz, 120Hz, 144Hz
        const baseLerp = config.lerpSpeed.spotlight;
        const alpha = 1 - Math.pow(1 - baseLerp, dt * 60);

        glowX += (pointerX - glowX) * alpha;
        glowY += (pointerY - glowY) * alpha;

        glowEl.style.transform = `translate3d(${glowX.toFixed(2)}px, ${glowY.toFixed(2)}px, 0)`;
        setState(resolveDomContext(pointerX, pointerY));
      }

      rafId = window.requestAnimationFrame(tick);
    }

    function start() {
      if (active || !shouldEnable()) return;
      active = true;
      ensureDom();
      applyCssVars();
      document.documentElement.classList.add("has-spotlight-cursor");

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerdown", onPointerDown, { passive: true });
      window.addEventListener("pointerup", onPointerUp, { passive: true });
      window.addEventListener("blur", onDocumentLeave);
      document.addEventListener("mouseleave", onDocumentLeave);

      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }

    function stop() {
      if (!active) return;
      active = false;
      window.cancelAnimationFrame(rafId);
      rafId = 0;
      hide();
      document.documentElement.classList.remove("has-spotlight-cursor");

      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("blur", onDocumentLeave);
      document.removeEventListener("mouseleave", onDocumentLeave);
    }

    function handleMediaChange() {
      if (shouldEnable()) {
        start();
      } else {
        stop();
      }
    }

    function init(options) {
      if (options && options.config) {
        config = deepMerge(SPOTLIGHT_CURSOR_CONFIG, options.config);
      }
      if (options && typeof options.contextResolver === "function") {
        contextResolver = options.contextResolver;
      }

      if (typeof mqCoarseOrNoHover.addEventListener === "function") {
        mqCoarseOrNoHover.addEventListener("change", handleMediaChange);
        mqReducedMotion.addEventListener("change", handleMediaChange);
      }

      handleMediaChange();
      return api;
    }

    const api = {
      config,
      init,
      destroy: stop,
      hide,
      setState,
      setDraggingShelf(dragging) {
        isDraggingShelf = Boolean(dragging);
      },
      setContextResolver(fn) {
        contextResolver = typeof fn === "function" ? fn : null;
      },
    };

    return api;
  }

  global.SPOTLIGHT_CURSOR_CONFIG = SPOTLIGHT_CURSOR_CONFIG;
  global.SpotlightCursor = createController();
})(window);
