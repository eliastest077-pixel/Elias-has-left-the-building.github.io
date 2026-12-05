import { useEffect, useRef } from "react";
import { Routes, Route, Link } from "react-router-dom";
import RadialMenu from "./components/RadialMenu";
import VerticalSideStrips from "./components/VerticalSideStrips";
import WorkShowcase from "./components/WorkShowcase";
import WaxStampOverlay from "./components/WaxStampOverlay";
import ResumeDownloadButton from "./components/ResumeDownloadButton";
import MusicPlayerButton from "./components/MusicPlayerButton";
import SpotlightCursor from "./components/SpotlightCursor";
import { medievalAudio } from "./audio/medievalAudio";

export function WorkPage() {
  return (
    <div
      className="h-full min-h-0 overflow-y-auto overscroll-contain text-[#f2ebd9] flex flex-col items-center justify-start sm:justify-center p-4 sm:p-6 pb-24 relative"
      style={{
        WebkitOverflowScrolling: "touch",
        background:
          "radial-gradient(ellipse 46% 50% at 50% 42%, rgba(188, 84, 26, 0.45) 0%, rgba(84, 30, 12, 0.24) 48%, transparent 78%), linear-gradient(135deg, #0b0d10 0%, #151214 50%, #090a0d 100%)",
      }}
    >
      <Link
        to="/"
        data-cursor="BACK"
        className="work-page-back-link text-[10px] sm:text-xs text-[#c3a47b] border border-[#c3a47b]/40 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full hover:bg-[#c3a47b]/20 transition-all font-mono shadow-[0_3px_12px_rgba(0,0,0,0.45)] bg-[#1a1712]/90 backdrop-blur-md"
      >
        ← Back to Portfolio
      </Link>
      <div className="w-full max-w-lg mt-24 sm:mt-10">
        <WorkShowcase />
      </div>
    </div>
  );
}

export function Scene() {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    const originalTitle = "Elias Baram Juel Andersen's portfolio";
    const awayTitle = "Coffee☕?";

    document.title = originalTitle;

    const handleBlur = () => {
      document.title = awayTitle;
    };

    const handleFocus = () => {
      document.title = originalTitle;
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        document.title = awayTitle;
      } else {
        document.title = originalTitle;
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      medievalAudio.ensurePlayingOnGesture();
      if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "Enter" || e.key === "Escape") {
        const tag = (document.activeElement?.tagName || "").toLowerCase();
        if (tag === "input" || tag === "textarea" || tag === "select") return;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
        }
        iframeRef.current?.contentWindow?.postMessage({ type: "NAV_KEY", key: e.key }, "*");
      }
    };

    const handlePointerDown = () => {
      medievalAudio.ensurePlayingOnGesture();
    };

    const handleMessage = (e: MessageEvent) => {
      if (e.data && e.data.type === "USER_INTERACTED") {
        medievalAudio.ensurePlayingOnGesture();
      }
    };

    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("message", handleMessage);

    return () => {
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("message", handleMessage);
    };
  }, []);

  return (
    <div
      className="shader-frame"
      id="shader-frame"
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        background:
          "radial-gradient(ellipse 42% 48% at 50% 42%, rgba(208, 96, 32, 0.72) 0%, rgba(154, 62, 18, 0.48) 30%, transparent 75%), linear-gradient(135deg, #0b0d10 0%, #151214 50%, #090a0d 100%)",
      }}
    >
      <VerticalSideStrips />
      <RadialMenu />
      <iframe
        ref={iframeRef}
        src="/landing-pages/bestsellers-book-showcase.html"
        title="Elias Baram Juel Andersen's portfolio"
        className="w-full h-full border-0 block"
        style={{ background: "transparent" }}
        sandbox="allow-downloads allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"
      />
    </div>
  );
}

export default function App() {
  return (
    <>
      <SpotlightCursor />
      <WaxStampOverlay />
      <ResumeDownloadButton />
      <MusicPlayerButton />
      <Routes>
        <Route path="/work" element={<WorkPage />} />
        <Route path="*" element={<Scene />} />
      </Routes>
    </>
  );
}


