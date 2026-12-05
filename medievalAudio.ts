// Background Music Engine — Narein (Jazz Edition) Live - TUL8TE

const TRACK_URL = "/assets/aistudio/Narein__Jazz_Edition__Live__-_TUL8TE_4ec67edc.mp3";

export interface MusicState {
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
}

class BackgroundMusicEngine {
  private audio: HTMLAudioElement | null = null;
  private isMusicPlaying = false;
  private isMuted = false;
  private userPaused = false;
  private volume = 0.45;
  private fadeTimer: number | null = null;
  private listeners: Set<(state: MusicState) => void> = new Set();

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === "undefined") return null;
    if (!this.audio) {
      const el = new Audio(TRACK_URL);
      el.loop = true;
      el.preload = "auto";
      el.volume = 0;
      el.muted = this.isMuted;

      el.addEventListener("play", () => {
        this.isMusicPlaying = true;
        this.notify();
      });
      el.addEventListener("pause", () => {
        this.isMusicPlaying = false;
        this.notify();
      });
      el.addEventListener("ended", () => {
        if (!el.loop) {
          this.isMusicPlaying = false;
          this.notify();
        }
      });

      this.audio = el;
    }
    return this.audio;
  }

  private fadeTo(targetVol: number, durationMs: number = 650) {
    const audio = this.audio;
    if (!audio) return;
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }

    const startVol = audio.volume;
    const steps = 20;
    const interval = Math.max(15, Math.round(durationMs / steps));
    let step = 0;

    this.fadeTimer = window.setInterval(() => {
      step++;
      const t = Math.min(1, step / steps);
      audio.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * t));
      if (t >= 1 && this.fadeTimer !== null) {
        window.clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
    }, interval);
  }

  // Page turning sound effect intentionally disabled
  public playPageTurn(_variant?: "open" | "flip" | "close" | "flutter" | "stamp" | "slide") {
    // Removed per user request
  }

  public async startMusic() {
    const audio = this.ensureAudio();
    if (!audio) return;
    this.userPaused = false;

    if (!audio.paused) {
      this.isMusicPlaying = true;
      this.fadeTo(this.isMuted ? 0 : this.volume, 400);
      this.notify();
      return;
    }

    try {
      audio.volume = 0;
      await audio.play();
      this.isMusicPlaying = true;
      this.fadeTo(this.isMuted ? 0 : this.volume, 700);
      this.notify();
    } catch {
      // Browser autoplay blocked until first user gesture
      this.isMusicPlaying = false;
      this.notify();
    }
  }

  public ensurePlayingOnGesture() {
    if (this.userPaused || this.isMusicPlaying) return;
    void this.startMusic();
  }

  public stopMusic() {
    const audio = this.audio;
    this.userPaused = true;
    if (!audio) {
      this.isMusicPlaying = false;
      this.notify();
      return;
    }
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    audio.pause();
    this.isMusicPlaying = false;
    this.notify();
  }

  public toggleMusic() {
    if (this.isMusicPlaying) {
      this.stopMusic();
    } else {
      void this.startMusic();
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.audio && !this.isMuted) {
      this.audio.volume = this.volume;
    }
    this.notify();
  }

  public toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.audio) {
      this.audio.muted = this.isMuted;
      if (!this.isMuted && this.isMusicPlaying) {
        this.audio.volume = this.volume;
      }
    }
    this.notify();
  }

  public getState(): MusicState {
    return {
      isPlaying: this.isMusicPlaying,
      isMuted: this.isMuted,
      volume: this.volume,
    };
  }

  public subscribe(cb: (state: MusicState) => void) {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  private notify() {
    const state = this.getState();
    this.listeners.forEach((cb) => cb(state));
  }
}

export const medievalAudio = new BackgroundMusicEngine();
