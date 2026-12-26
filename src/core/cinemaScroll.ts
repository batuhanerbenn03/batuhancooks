export interface CinemaStageRange {
  readonly index: number;
  readonly plateStart: number;
  readonly platePeakStart: number;
  readonly platePeakEnd: number;
  readonly plateEnd: number;
  readonly overlayStart: number;
  readonly overlayEnd: number;
  readonly glowHex: string;
  readonly elevationM: number;
  readonly panX: number;
  readonly panY: number;
}

export const CINEMA_STAGES: readonly CinemaStageRange[] = [
  {
    index: 0,
    plateStart: 0.0,
    platePeakStart: 0.0,
    platePeakEnd: 0.11,
    plateEnd: 0.18,
    overlayStart: 0.0,
    overlayEnd: 0.105,
    glowHex: '#d97745',
    elevationM: 0.0,
    panX: 0,
    panY: 0,
  },
  {
    index: 1,
    plateStart: 0.11,
    platePeakStart: 0.18,
    platePeakEnd: 0.28,
    plateEnd: 0.35,
    overlayStart: 0.145,
    overlayEnd: 0.285,
    glowHex: '#c8683c',
    elevationM: 1.8,
    panX: -12,
    panY: 6,
  },
  {
    index: 2,
    plateStart: 0.28,
    platePeakStart: 0.35,
    platePeakEnd: 0.45,
    plateEnd: 0.52,
    overlayStart: 0.32,
    overlayEnd: 0.46,
    glowHex: '#94a3b8',
    elevationM: 3.6,
    panX: 10,
    panY: -8,
  },
  {
    index: 3,
    plateStart: 0.45,
    platePeakStart: 0.52,
    platePeakEnd: 0.62,
    plateEnd: 0.69,
    overlayStart: 0.495,
    overlayEnd: 0.635,
    glowHex: '#a8c7ff',
    elevationM: 5.8,
    panX: -10,
    panY: -4,
  },
  {
    index: 4,
    plateStart: 0.62,
    platePeakStart: 0.69,
    platePeakEnd: 0.79,
    plateEnd: 0.87,
    overlayStart: 0.67,
    overlayEnd: 0.805,
    glowHex: '#d9a77e',
    elevationM: 7.4,
    panX: 8,
    panY: 4,
  },
  {
    index: 5,
    plateStart: 0.79,
    platePeakStart: 0.87,
    platePeakEnd: 1.0,
    plateEnd: 1.0,
    overlayStart: 0.855,
    overlayEnd: 1.01,
    glowHex: '#f2b872',
    elevationM: 7.4,
    panX: 0,
    panY: 0,
  },
];

export interface CinemaSnapshot {
  readonly progress: number;
  readonly activePlateIndex: number;
  readonly activeOverlayIndex: number;
  readonly elevationM: number;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 === edge0) return x >= edge1 ? 1 : 0;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export class CinemaScrollStage {
  private readonly wrapper: HTMLElement;
  private readonly plates: readonly HTMLElement[];
  private readonly onUpdate?: (snapshot: CinemaSnapshot) => void;
  private readonly reducedMotion: boolean;

  private targetProgress = 0;
  private currentProgress = 0;
  private rafId: number | null = null;
  private isActive = true;
  private lastGlow = '';
  private lastSnapshotKey = '';
  private observer: IntersectionObserver | null = null;

  constructor(
    wrapper: HTMLElement,
    plateElements: readonly HTMLElement[],
    onUpdate?: (snapshot: CinemaSnapshot) => void,
  ) {
    this.wrapper = wrapper;
    this.plates = plateElements;
    this.onUpdate = onUpdate;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.targetProgress = this.readScrollProgress();
    this.currentProgress = this.targetProgress;
    this.applyFrame(this.currentProgress);

    window.addEventListener('scroll', this.handleScroll, { passive: true });
    window.addEventListener('resize', this.handleScroll, { passive: true });

    this.observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        this.setActive(visible);
      },
      { threshold: 0.01 },
    );
    this.observer.observe(this.wrapper);
  }

  public setActive(active: boolean): void {
    this.isActive = active;
    if (active) {
      this.schedule();
    } else if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public jumpToProgress(progress: number): void {
    const p = clamp01(progress);
    const scrollable = Math.max(0, this.wrapper.offsetHeight - window.innerHeight);
    window.scrollTo({ top: p * scrollable, behavior: this.reducedMotion ? 'auto' : 'smooth' });
  }

  public dispose(): void {
    window.removeEventListener('scroll', this.handleScroll);
    window.removeEventListener('resize', this.handleScroll);
    this.observer?.disconnect();
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private readonly handleScroll = (): void => {
    this.targetProgress = this.readScrollProgress();
    if (this.isActive) {
      this.schedule();
    }
  };

  private readScrollProgress(): number {
    const rect = this.wrapper.getBoundingClientRect();
    const scrollable = Math.max(1, this.wrapper.offsetHeight - window.innerHeight);
    return clamp01(-rect.top / scrollable);
  }

  private schedule(): void {
    if (this.rafId !== null || !this.isActive) return;
    this.rafId = window.requestAnimationFrame(this.tick);
  }

  private readonly tick = (): void => {
    this.rafId = null;
    if (!this.isActive) return;

    const diff = this.targetProgress - this.currentProgress;
    if (this.reducedMotion || Math.abs(diff) < 0.0004) {
      this.currentProgress = this.targetProgress;
    } else {
      this.currentProgress += diff * 0.14;
    }

    this.applyFrame(this.currentProgress);

    if (Math.abs(this.targetProgress - this.currentProgress) >= 0.0004) {
      this.schedule();
    }
  };

  private applyFrame(p: number): void {
    let bestPlateIdx = 0;
    let bestPlateOpacity = -1;

    for (let i = 0; i < this.plates.length; i += 1) {
      const stage = CINEMA_STAGES[i];
      const plate = this.plates[i];
      if (!stage || !plate) continue;

      let opacity = 0;
      if (i === 0) {
        opacity = p <= stage.platePeakEnd ? 1 : 1 - smoothstep(stage.platePeakEnd, stage.plateEnd, p);
      } else if (i === this.plates.length - 1) {
        opacity = p >= stage.platePeakStart ? 1 : smoothstep(stage.plateStart, stage.platePeakStart, p);
      } else if (p >= stage.plateStart && p <= stage.plateEnd) {
        const fadeIn = smoothstep(stage.plateStart, stage.platePeakStart, p);
        const fadeOut = 1 - smoothstep(stage.platePeakEnd, stage.plateEnd, p);
        opacity = Math.min(fadeIn, fadeOut);
      }

      if (opacity > bestPlateOpacity) {
        bestPlateOpacity = opacity;
        bestPlateIdx = i;
      }

      const span = Math.max(0.01, stage.plateEnd - stage.plateStart);
      const localT = clamp01((p - stage.plateStart) / span);

      if (this.reducedMotion) {
        plate.style.opacity = opacity.toFixed(4);
        plate.style.transform = 'scale(1)';
      } else {
        const scale = 1.0 + localT * 0.075;
        const tx = (localT - 0.5) * stage.panX;
        const ty = (localT - 0.5) * stage.panY;
        plate.style.opacity = opacity.toFixed(4);
        plate.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      }
      plate.style.visibility = opacity > 0.002 ? 'visible' : 'hidden';
    }

    const activeStage = CINEMA_STAGES[bestPlateIdx] ?? CINEMA_STAGES[0];
    if (this.lastGlow !== activeStage.glowHex) {
      this.lastGlow = activeStage.glowHex;
      this.wrapper.style.setProperty('--story-glow', activeStage.glowHex);
    }

    // Strict mutually exclusive overlay index (-1 during clean transition dead-zones)
    let activeOverlayIndex = -1;
    for (const stage of CINEMA_STAGES) {
      if (p >= stage.overlayStart && p <= stage.overlayEnd) {
        activeOverlayIndex = stage.index;
        break;
      }
    }

    // Smooth elevation readout (0.0m -> 7.4m)
    const elevationM = Math.min(7.4, Math.max(0, smoothstep(0.08, 0.78, p) * 7.4));
    const snapshotKey = `${Math.round(p * 200)}:${bestPlateIdx}:${activeOverlayIndex}`;
    if (snapshotKey !== this.lastSnapshotKey) {
      this.lastSnapshotKey = snapshotKey;
      this.onUpdate?.({
        progress: p,
        activePlateIndex: bestPlateIdx,
        activeOverlayIndex,
        elevationM,
      });
    }
  }
}
