import React, { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { medievalAudio, MusicState } from "../audio/medievalAudio";
import "./MusicPlayerButton.css";

export default function MusicPlayerButton() {
  const [state, setState] = useState<MusicState>(() => medievalAudio.getState());

  useEffect(() => {
    const unsubscribe = medievalAudio.subscribe(setState);
    void medievalAudio.startMusic();
    return unsubscribe;
  }, []);

  return (
    <div id="music-player-corner" className="music-player-corner">
      <button
        type="button"
        onClick={() => medievalAudio.toggleMusic()}
        data-cursor="MUSIC"
        aria-label={state.isPlaying ? "Turn off music" : "Turn on music"}
        aria-pressed={state.isPlaying}
        title={state.isPlaying ? "Turn off music" : "Turn on music"}
        className="flex items-center gap-2 bg-[#1a1712]/92 backdrop-blur-md border border-[#c3a47b]/60 hover:border-[#c3a47b] hover:bg-[#c3a47b]/15 text-[#e6d5b8] hover:text-[#fff6e5] rounded-full px-3.5 py-1.5 sm:px-5 sm:py-2 shadow-[0_4px_16px_rgba(0,0,0,0.55)] transition-all hover:scale-[1.04] active:scale-95 cursor-pointer"
      >
        {state.isPlaying ? (
          <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#c3a47b]" />
        ) : (
          <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#c3a47b]" />
        )}
        <span className="font-serif tracking-wider text-[11.5px] sm:text-[13.5px] uppercase font-semibold whitespace-nowrap">
          {state.isPlaying ? "Music" : "Play Music"}
        </span>
      </button>
    </div>
  );
}
