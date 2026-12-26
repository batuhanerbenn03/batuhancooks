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
    id: 'driving-ambition',
    title: 'Driving Ambition',
    artist: 'Mixkit (Telifsiz)',
    src: './audio/driving-ambition.mp3',
  },
  {
    id: 'valley-sunset',
    title: 'Valley Sunset',
    artist: 'Mixkit (Telifsiz)',
    src: './audio/valley-sunset.mp3',
  },
];

type StateListener = (state: AudioState) => void;

export class AmbientAudioPlayer {
  private readonly audio: HTMLAudioElement;
  private readonly listeners = new Set<StateListener>();
  private trackIndex = 0;
  private isPlaying = false;
  private targetVolume = 0.26;
  private fadeTimer: number | null = null;

  constructor() {
    this.audio = new Audio(TRACKS[0].src);
    this.audio.loop = true;
    this.audio.preload = 'metadata';
    this.audio.volume = 0;
  }

  public getState(): AudioState {
    return {
      isPlaying: this.isPlaying,
      trackIndex: this.trackIndex,
      track: TRACKS[this.trackIndex],
    };
  }

  public onStateChange(cb: StateListener): () => void {
    this.listeners.add(cb);
    cb(this.getState());
    return () => {
      this.listeners.delete(cb);
    };
  }

  public setVolume(v: number): void {
    this.targetVolume = Math.max(0, Math.min(1, v));
    if (this.isPlaying) {
      this.stopFade();
      this.audio.volume = this.targetVolume;
    }
  }

  public async toggle(): Promise<boolean> {
    if (this.isPlaying) {
      this.pause();
      return false;
    }
    return this.play();
  }

  public async nextTrack(): Promise<void> {
    const wasPlaying = this.isPlaying;
    this.stopFade();
    this.trackIndex = (this.trackIndex + 1) % TRACKS.length;
    this.audio.src = TRACKS[this.trackIndex].src;
    this.audio.currentTime = 0;

    if (wasPlaying) {
      this.audio.volume = 0;
      try {
        await this.audio.play();
        this.isPlaying = true;
        this.fadeTo(this.targetVolume, 800);
      } catch {
        this.isPlaying = false;
      }
    }
    this.emit();
  }

  public dispose(): void {
    this.stopFade();
    this.audio.pause();
    this.audio.src = '';
    this.listeners.clear();
  }

  private async play(): Promise<boolean> {
    this.stopFade();
    this.audio.volume = 0;
    try {
      await this.audio.play();
      this.isPlaying = true;
      this.fadeTo(this.targetVolume, 800);
      this.emit();
      return true;
    } catch {
      this.isPlaying = false;
      this.emit();
      return false;
    }
  }

  private pause(): void {
    this.stopFade();
    const startVol = this.audio.volume;
    if (startVol <= 0.01) {
      this.audio.pause();
      this.isPlaying = false;
      this.emit();
      return;
    }
    this.isPlaying = false;
    this.emit();
    this.fadeTo(0, 300, () => {
      if (!this.isPlaying) {
        this.audio.pause();
      }
    });
  }

  private stopFade(): void {
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  private fadeTo(target: number, durationMs: number, onComplete?: () => void): void {
    this.stopFade();
    const startVol = this.audio.volume;
    const stepMs = 25;
    const steps = Math.max(1, Math.round(durationMs / stepMs));
    let currentStep = 0;

    this.fadeTimer = window.setInterval(() => {
      currentStep += 1;
      const ratio = Math.min(1, currentStep / steps);
      const nextVol = startVol + (target - startVol) * ratio;
      this.audio.volume = Math.max(0, Math.min(1, nextVol));

      if (ratio >= 1) {
        this.stopFade();
        if (onComplete) onComplete();
      }
    }, stepMs);
  }

  private emit(): void {
    const snapshot = this.getState();
    this.listeners.forEach((cb) => cb(snapshot));
  }
}
