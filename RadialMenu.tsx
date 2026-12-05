import React, { useEffect, useRef, useCallback } from "react";
import { gsap } from "gsap";
import { Menu, User, Briefcase, Mail } from "lucide-react";
import "./RadialMenu.css";

export default function RadialMenu() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const fabBtnRef = useRef<HTMLButtonElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const ctxRef = useRef<gsap.Context | null>(null);
  const isOpenRef = useRef(false);

  const buildTimeline = useCallback(() => {
    if (ctxRef.current) {
      ctxRef.current.revert();
      ctxRef.current = null;
    }
    if (!wrapRef.current) return;

    ctxRef.current = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>(".fab-item");
      if (!items || items.length === 0) return;

      gsap.set(items, { x: 0, y: 0, scale: 0, opacity: 0, pointerEvents: "none" });
      gsap.set("#fabBtn svg", { rotation: 0 });

      const radius = window.innerWidth <= 640 ? 95 : 120;
      const startAngle = 180;
      const endAngle = 270;
      const angleStep = (endAngle - startAngle) / (items.length - 1);

      const tl = gsap.timeline({
        paused: true,
        onStart: () => {
          gsap.set(items, { pointerEvents: "auto" });
        },
        onReverseComplete: () => {
          gsap.set(items, { pointerEvents: "none" });
        },
      });

      items.forEach((item, i) => {
        const angle = (startAngle + angleStep * i) * (Math.PI / 180);
        const tx = Math.cos(angle) * radius;
        const ty = Math.sin(angle) * radius;

        tl.to(
          item,
          {
            x: tx,
            y: ty,
            scale: 1,
            opacity: 1,
            duration: 0.55,
            ease: "elastic.out(1, 0.5)",
          },
          i * 0.05
        );
      });

      tl.to(
        "#fabBtn svg",
        {
          rotation: 90,
          duration: 0.3,
          ease: "back.out(1.7)",
        },
        0
      );

      tlRef.current = tl;
      isOpenRef.current = false;
      if (fabBtnRef.current) {
        fabBtnRef.current.setAttribute("aria-expanded", "false");
      }
    }, wrapRef);
  }, []);

  const closeMenu = useCallback(() => {
    const tl = tlRef.current;
    if (!tl || !isOpenRef.current) return;
    tl.timeScale(1.4).reverse();
    isOpenRef.current = false;
    if (fabBtnRef.current) {
      fabBtnRef.current.setAttribute("aria-expanded", "false");
    }
  }, []);

  const toggleMenu = useCallback(() => {
    const tl = tlRef.current;
    if (!tl) return;

    if (isOpenRef.current) {
      closeMenu();
    } else {
      tl.timeScale(1).play();
      isOpenRef.current = true;
      if (fabBtnRef.current) {
        fabBtnRef.current.setAttribute("aria-expanded", "true");
      }
    }
  }, [closeMenu]);

  useEffect(() => {
    buildTimeline();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpenRef.current) {
        closeMenu();
      }
    };

    const handleOutsidePointer = (e: PointerEvent) => {
      if (
        isOpenRef.current &&
        wrapRef.current &&
        !wrapRef.current.contains(e.target as Node)
      ) {
        closeMenu();
      }
    };

    const handleResize = () => {
      if (!isOpenRef.current) {
        buildTimeline();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointerdown", handleOutsidePointer);
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointerdown", handleOutsidePointer);
      window.removeEventListener("resize", handleResize);
      if (ctxRef.current) {
        ctxRef.current.revert();
        ctxRef.current = null;
      }
      tlRef.current = null;
    };
  }, [buildTimeline, closeMenu]);

  const handleItemClick = (bookKey: string) => {
    closeMenu();

    try {
      const iframe = document.querySelector<HTMLIFrameElement>("iframe");
      if (iframe?.contentWindow) {
        iframe.contentWindow.postMessage({ type: "SELECT_BOOK", book: bookKey }, "*");
      }
    } catch {
      // ignore postMessage errors
    }
  };

  return (
    <div ref={wrapRef} className="fab-wrap" id="fabWrap">
      <button
        type="button"
        className="fab-item"
        data-cursor="ABOUT"
        aria-label="About me"
        title="About me"
        onClick={() => handleItemClick("claude")}
      >
        <User size={19} strokeWidth={2} />
      </button>
      <button
        type="button"
        className="fab-item"
        data-cursor="WORK"
        aria-label="My work"
        title="My work"
        onClick={() => handleItemClick("cursor")}
      >
        <Briefcase size={19} strokeWidth={2} />
      </button>
      <button
        type="button"
        className="fab-item"
        data-cursor="CONTACT"
        aria-label="Contact me"
        title="Contact me"
        onClick={() => handleItemClick("codex")}
      >
        <Mail size={19} strokeWidth={2} />
      </button>
      <button
        ref={fabBtnRef}
        type="button"
        className="fab"
        id="fabBtn"
        data-cursor="MENU"
        aria-label="Toggle navigation menu"
        aria-expanded="false"
        onClick={toggleMenu}
        style={{ backgroundColor: "#C4A482", color: "#0e100f" }}
      >
        <Menu size={28} strokeWidth={2.5} />
      </button>
    </div>
  );
}
