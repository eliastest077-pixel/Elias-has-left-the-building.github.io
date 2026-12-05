import React, { useEffect, useRef } from "react";
import "./SpotlightCursor.css";

/* ============================================================================
   CONFIGURATION — Customize colors, sizes, glow strength, and lerp speed
   ============================================================================ */
export const SPOTLIGHT_CURSOR_CONFIG = {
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
    dot: 7,
    ring: 36,
    spotlight: 310,
    pillHeight: 28,
  },
  glowStrength: {
    idleOpacity: 0.95,
    hoverOpacity: 1.0,
    idleScale: 1.0,
    hoverScale: 1.15,
  },
  lerpSpeed: {
    spotlight: 0.12,
  },
  interactiveSelector:
    'a, button, [role="button"], input[type="button"], input[type="submit"], summary, [data-cursor]',
};

type CursorMode = "idle" | "ring" | "label";

export default function SpotlightCursor() {
  const glowRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const mqCoarseOrNoHover = window.matchMedia("(hover: none), (pointer: coarse)");
    const mqReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let active = false;
    let visible = false;
    let rafId = 0;
    let pointerX = -999;
    let pointerY = -999;
    let glowX = -999;
    let glowY = -999;
    let lastTime = performance.now();
    let currentMode: CursorMode = "idle";
    let currentLabel = "";

    const applyCssVars = () => {
      const root = document.documentElement.style;
      const c = SPOTLIGHT_CURSOR_CONFIG;
      root.setProperty("--rsc-dot-color", c.colors.dot);
      root.setProperty("--rsc-ring-border", c.colors.ringBorder);
      root.setProperty("--rsc-ring-bg", c.colors.ringBg);
      root.setProperty("--rsc-pill-bg", c.colors.pillBg);
      root.setProperty("--rsc-pill-border", c.colors.pillBorder);
      root.setProperty("--rsc-pill-text", c.colors.pillText);
      root.setProperty("--rsc-glow-inner", c.colors.glowInner);
      root.setProperty("--rsc-glow-mid", c.colors.glowMid);
      root.setProperty("--rsc-glow-outer", c.colors.glowOuter);
      root.setProperty("--rsc-dot-size", `${c.sizes.dot}px`);
      root.setProperty("--rsc-ring-size", `${c.sizes.ring}px`);
      root.setProperty("--rsc-glow-size", `${c.sizes.spotlight}px`);
      root.setProperty("--rsc-pill-height", `${c.sizes.pillHeight}px`);
      root.setProperty("--rsc-glow-opacity-idle", String(c.glowStrength.idleOpacity));
      root.setProperty("--rsc-glow-opacity-hover", String(c.glowStrength.hoverOpacity));
      root.setProperty("--rsc-glow-scale-idle", String(c.glowStrength.idleScale));
      root.setProperty("--rsc-glow-scale-hover", String(c.glowStrength.hoverScale));
    };

    const show = () => {
      if (visible) return;
      visible = true;
      glowRef.current?.classList.add("is-visible");
      pointerRef.current?.classList.add("is-visible");
    };

    const hide = () => {
      if (!visible) return;
      visible = false;
      glowRef.current?.classList.remove("is-visible", "is-pressed");
      pointerRef.current?.classList.remove("is-visible", "is-pressed");
    };

    const setCursorState = (mode: CursorMode, label: string) => {
      if (pointerRef.current && mode !== currentMode) {
        currentMode = mode;
        pointerRef.current.dataset.mode = mode;
      }
      if (labelRef.current && label !== currentLabel) {
        currentLabel = label;
        labelRef.current.textContent = label;
      }
      glowRef.current?.classList.toggle("is-hover", mode !== "idle");
    };

    const resolveContext = (x: number, y: number): { mode: CursorMode; label: string } => {
      const el = document.elementFromPoint(x, y);
      if (!el || el instanceof HTMLIFrameElement) {
        return { mode: "idle", label: "" };
      }

      const explicit = el.closest("[data-cursor]");
      if (explicit) {
        const text = (explicit.getAttribute("data-cursor") || "").trim();
        if (text === "none") return { mode: "idle", label: "" };
        if (text.length > 0) return { mode: "label", label: text };
        return { mode: "ring", label: "" };
      }

      const interactive = el.closest(SPOTLIGHT_CURSOR_CONFIG.interactiveSelector);
      if (interactive) {
        return { mode: "ring", label: "" };
      }

      return { mode: "idle", label: "" };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!active) return;
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") {
        hide();
        return;
      }
      if (e.target instanceof HTMLIFrameElement) {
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

      if (pointerRef.current) {
        pointerRef.current.style.transform = `translate3d(${pointerX.toFixed(2)}px, ${pointerY.toFixed(2)}px, 0)`;
      }
    };

    const onPointerOver = (e: PointerEvent) => {
      if (e.target instanceof HTMLIFrameElement) {
        hide();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!active || (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen")) return;
      glowRef.current?.classList.add("is-pressed");
      pointerRef.current?.classList.add("is-pressed");
    };

    const onPointerUp = () => {
      glowRef.current?.classList.remove("is-pressed");
      pointerRef.current?.classList.remove("is-pressed");
    };

    const tick = (now: number) => {
      if (!active) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (visible && glowRef.current) {
        const alpha = 1 - Math.pow(1 - SPOTLIGHT_CURSOR_CONFIG.lerpSpeed.spotlight, dt * 60);
        glowX += (pointerX - glowX) * alpha;
        glowY += (pointerY - glowY) * alpha;
        glowRef.current.style.transform = `translate3d(${glowX.toFixed(2)}px, ${glowY.toFixed(2)}px, 0)`;

        const next = resolveContext(pointerX, pointerY);
        setCursorState(next.mode, next.label);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (active || mqCoarseOrNoHover.matches || mqReducedMotion.matches) return;
      active = true;
      applyCssVars();
      document.documentElement.classList.add("has-react-spotlight-cursor");

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("pointerover", onPointerOver, { passive: true });
      window.addEventListener("pointerdown", onPointerDown, { passive: true });
      window.addEventListener("pointerup", onPointerUp, { passive: true });
      window.addEventListener("blur", hide);
      document.addEventListener("mouseleave", hide);

      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const stop = () => {
      if (!active) return;
      active = false;
      window.cancelAnimationFrame(rafId);
      rafId = 0;
      hide();
      document.documentElement.classList.remove("has-react-spotlight-cursor");

      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerover", onPointerOver);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("blur", hide);
      document.removeEventListener("mouseleave", hide);
    };

    const syncEnabled = () => {
      if (!mqCoarseOrNoHover.matches && !mqReducedMotion.matches) {
        start();
      } else {
        stop();
      }
    };

    syncEnabled();
    mqCoarseOrNoHover.addEventListener("change", syncEnabled);
    mqReducedMotion.addEventListener("change", syncEnabled);

    return () => {
      stop();
      mqCoarseOrNoHover.removeEventListener("change", syncEnabled);
      mqReducedMotion.removeEventListener("change", syncEnabled);
    };
  }, []);

  return (
    <>
      <div ref={glowRef} className="rsc-glow" aria-hidden="true">
        <div className="rsc-glow-core" />
      </div>
      <div ref={pointerRef} className="rsc-pointer" data-mode="idle" aria-hidden="true">
        <div className="rsc-badge">
          <span ref={labelRef} className="rsc-label" />
        </div>
      </div>
    </>
  );
}
