export interface AudioTrack {
  readonly id: string;
  readonly title: string;
  readonly artist: string;
  readonly src: string;
}

export interface AudioState {
  readonly isPlaying: boolean;
  readonly trackIndex: number;
  readonly track: AudioTrack;
}

export const TRACKS: readonly AudioTrack[] = [
  {
    id: 'hazy',
    title: 'Hazy After Hours',
    artist: 'Mixkit (Telifsiz)',
    src: './audio/hazy-after-hours.mp3',
  },
  {
    id: 'vastness',
    title: 'Vastness',
    artist: 'Mixkit (Telifsiz)',
    src: './audio/vastness.mp3',
  },
] as const;

type StateListener = (state: AudioState) => void;

const DEFAULT_VOLUME = 0.35;
const FADE_IN_MS = 600;
const FADE_OUT_MS = 250;
const RAMP_STEP_MS = 20;

export class AmbientAudioPlayer {
  private readonly audio: HTMLAudioElement;
  private readonly listeners: Set<StateListener> = new Set();
  private trackIndex = 0;
  private isPlaying = false;
  private targetVolume = DEFAULT_VOLUME;
  private rampTimer: number | null = null;
  private disposed = false;

  constructor(initialIndex = 0) {
    this.trackIndex = ((initialIndex % TRACKS.length) + TRACKS.length) % TRACKS.length;
    this.audio = new Audio();
    this.audio.loop = true;
    this.audio.preload = 'metadata';
    this.audio.volume = 0;
    this.audio.src = this.getCurrentTrack().src;
  }

  private getCurrentTrack(): AudioTrack {
    return TRACKS[this.trackIndex] ?? TRACKS[0];
  }

  private clearRamp(): void {
    if (this.rampTimer !== null) {
      window.clearInterval(this.rampTimer);
      this.rampTimer = null;
    }
  }

  private rampVolume(from: number, to: number, durationMs: number, onComplete?: () => void): void {
    this.clearRamp();
    const startTime = performance.now();
    this.audio.volume = Math.min(1, Math.max(0, from));

    this.rampTimer = window.setInterval(() => {
      if (this.disposed) {
        this.clearRamp();
        return;
      }

      const elapsed = performance.now() - startTime;
      const t = Math.min(1, elapsed / Math.max(1, durationMs));
      const next = from + (to - from) * t;
      this.audio.volume = Math.min(1, Math.max(0, next));

      if (t >= 1) {
        this.clearRamp();
        onComplete?.();
      }
    }, RAMP_STEP_MS);
  }

  private emit(): void {
    const snapshot = this.getState();
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }

  private async playCurrent(): Promise<boolean> {
    if (this.disposed) {
      return false;
    }

    this.clearRamp();
    this.audio.volume = 0;

    try {
      await this.audio.play();
      if (this.disposed) {
        this.audio.pause();
        return false;
      }
      this.isPlaying = true;
      this.emit();
      this.rampVolume(0, this.targetVolume, FADE_IN_MS);
      return true;
    } catch {
      this.isPlaying = false;
      this.audio.volume = 0;
      this.emit();
      return false;
    }
  }

  public async toggle(): Promise<boolean> {
    if (this.disposed) {
      return false;
    }

    if (this.isPlaying) {
      this.isPlaying = false;
      this.emit();
      const startVol = this.audio.volume;
      this.rampVolume(startVol, 0, FADE_OUT_MS, () => {
        if (!this.isPlaying) {
          this.audio.pause();
        }
      });
      return false;
    }

    return this.playCurrent();
  }

  public async nextTrack(): Promise<void> {
    if (this.disposed) {
      return;
    }

    const wasPlaying = this.isPlaying;
    this.clearRamp();
    this.audio.pause();

    this.trackIndex = (this.trackIndex + 1) % TRACKS.length;
    this.audio.src = this.getCurrentTrack().src;
    this.audio.load();

    if (wasPlaying) {
      await this.playCurrent();
      return;
    }

    this.audio.volume = 0;
    this.emit();
  }

  public setVolume(v: number): void {
    const clamped = Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : DEFAULT_VOLUME;
    this.targetVolume = clamped;
    if (this.isPlaying && this.rampTimer === null && !this.disposed) {
      this.audio.volume = clamped;
    }
  }

  public getState(): AudioState {
    return {
      isPlaying: this.isPlaying,
      trackIndex: this.trackIndex,
      track: this.getCurrentTrack(),
    };
  }

  public onStateChange(cb: (state: AudioState) => void): () => void {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  public dispose(): void {
    if (this.disposed) {
      return;
    }

    this.disposed = true;
    this.clearRamp();
    this.isPlaying = false;
    this.audio.pause();
    this.audio.removeAttribute('src');
    this.audio.load();
    this.listeners.clear();
  }
}
