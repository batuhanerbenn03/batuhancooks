export interface DepthDeckController {
  refresh: () => void;
  dispose: () => void;
}

export interface DepthDeckOptions {
  beamSelector?: string;
  sceneSelector?: string;
}

const DEFAULT_BEAM_SELECTOR = '#scroll-beam';
const DEFAULT_SCENE_SELECTOR = '.deck-scene';
const MOBILE_BREAKPOINT_PX = 768;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function lerp(start: number, end: number, amount: number): number {
  return start + (end - start) * amount;
}

function resetSceneVars(scene: HTMLElement): void {
  const card = scene.querySelector<HTMLElement>('.deck-card');
  const media = scene.querySelector<HTMLElement>('.deck-media');

  if (card) {
    card.style.removeProperty('--deck-scale');
    card.style.removeProperty('--deck-y');
    card.style.removeProperty('--deck-opacity');
    card.style.removeProperty('--deck-blur');
  }

  if (media) {
    media.style.removeProperty('--parallax-y');
  }
}

export function initDepthDeck(options?: DepthDeckOptions): DepthDeckController {
  const beamSelector = options?.beamSelector ?? DEFAULT_BEAM_SELECTOR;
  const sceneSelector = options?.sceneSelector ?? DEFAULT_SCENE_SELECTOR;

  const beam = document.querySelector<HTMLElement>(beamSelector);
  let scenes = Array.from(document.querySelectorAll<HTMLElement>(sceneSelector));
  const activeScenes = new Set<HTMLElement>();

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT_PX}px)`);

  let rafId = 0;
  let observer: IntersectionObserver | null = null;
  let disposed = false;

  const isDisabled = (): boolean => reducedMotionQuery.matches || mobileQuery.matches;

  const updateBeam = (): void => {
    if (!beam) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = clamp(window.scrollY / maxScroll, 0, 1);
    beam.style.transform = `scaleX(${progress.toFixed(4)})`;
  };

  const updateScene = (scene: HTMLElement, viewportHeight: number): void => {
    const rect = scene.getBoundingClientRect();
    const card = scene.querySelector<HTMLElement>('.deck-card');
    const media = scene.querySelector<HTMLElement>('.deck-media');

    // Normalized position: -1 (entering below viewport center) -> 0 (centered) -> +1 (exiting above)
    const sceneCenter = rect.top + rect.height * 0.5;
    const viewportCenter = viewportHeight * 0.5;
    const normDistance = (viewportCenter - sceneCenter) / Math.max(1, viewportHeight * 0.85);
    const t = clamp(normDistance, -1, 1);

    let scale: number;
    let translateY: number;
    let opacity: number;
    let blur: number;

    if (t <= 0) {
      // Entering phase: t goes from -1 -> 0
      const p = 1 + t;
      scale = lerp(0.93, 1.0, p);
      translateY = lerp(28, 0, p);
      opacity = lerp(0.38, 1.0, p);
      blur = lerp(2.0, 0, p);
    } else {
      // Exiting phase: t goes from 0 -> +1
      const p = t;
      scale = lerp(1.0, 0.95, p);
      translateY = lerp(0, -18, p);
      opacity = lerp(1.0, 0.65, p);
      blur = lerp(0, 1.5, p);
    }

    if (card) {
      card.style.setProperty('--deck-scale', scale.toFixed(4));
      card.style.setProperty('--deck-y', `${translateY.toFixed(2)}px`);
      card.style.setProperty('--deck-opacity', opacity.toFixed(4));
      card.style.setProperty('--deck-blur', `${blur.toFixed(2)}px`);
    }

    if (media) {
      const parallaxY = lerp(-24, 24, (t + 1) * 0.5);
      media.style.setProperty('--parallax-y', `${parallaxY.toFixed(2)}px`);
    }
  };

  const flush = (): void => {
    rafId = 0;
    if (disposed) return;

    updateBeam();

    if (isDisabled()) {
      scenes.forEach(resetSceneVars);
      return;
    }

    const viewportHeight = window.innerHeight;
    activeScenes.forEach((scene) => {
      updateScene(scene, viewportHeight);
    });
  };

  const scheduleUpdate = (): void => {
    if (disposed || rafId !== 0) return;
    rafId = window.requestAnimationFrame(flush);
  };

  const bindObserver = (): void => {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    activeScenes.clear();

    if (isDisabled() || typeof IntersectionObserver === 'undefined') {
      scenes.forEach(resetSceneVars);
      return;
    }

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const target = entry.target;
          if (!(target instanceof HTMLElement)) continue;
          if (entry.isIntersecting) {
            activeScenes.add(target);
          } else {
            activeScenes.delete(target);
          }
        }
        scheduleUpdate();
      },
      {
        root: null,
        rootMargin: '25% 0px 25% 0px',
        threshold: 0,
      },
    );

    for (const scene of scenes) {
      observer.observe(scene);
    }
  };

  const handleEnvironmentChange = (): void => {
    bindObserver();
    scheduleUpdate();
  };

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  reducedMotionQuery.addEventListener('change', handleEnvironmentChange);
  mobileQuery.addEventListener('change', handleEnvironmentChange);

  bindObserver();
  scheduleUpdate();

  return {
    refresh: (): void => {
      if (disposed) return;
      scenes = Array.from(document.querySelectorAll<HTMLElement>(sceneSelector));
      bindObserver();
      scheduleUpdate();
    },
    dispose: (): void => {
      if (disposed) return;
      disposed = true;
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      activeScenes.clear();
      scenes.forEach(resetSceneVars);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      reducedMotionQuery.removeEventListener('change', handleEnvironmentChange);
      mobileQuery.removeEventListener('change', handleEnvironmentChange);
    },
  };
}

export function initCursorSpotlight(selector = '.glass-card'): () => void {
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!hasFinePointer || prefersReducedMotion) {
    return () => {};
  }

  let currentCard: HTMLElement | null = null;

  const handlePointerMove = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return;
    const target = event.target;
    if (!(target instanceof Element)) return;

    const card = target.closest<HTMLElement>(selector);
    if (!card) {
      if (currentCard) {
        currentCard.style.removeProperty('--mx');
        currentCard.style.removeProperty('--my');
        currentCard = null;
      }
      return;
    }

    if (currentCard && currentCard !== card) {
      currentCard.style.removeProperty('--mx');
      currentCard.style.removeProperty('--my');
    }

    currentCard = card;
    const rect = card.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const mx = clamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100);
    const my = clamp(((event.clientY - rect.top) / rect.height) * 100, 0, 100);
    card.style.setProperty('--mx', `${mx.toFixed(1)}%`);
    card.style.setProperty('--my', `${my.toFixed(1)}%`);
  };

  window.addEventListener('pointermove', handlePointerMove, { passive: true });

  return (): void => {
    window.removeEventListener('pointermove', handlePointerMove);
    if (currentCard) {
      currentCard.style.removeProperty('--mx');
      currentCard.style.removeProperty('--my');
      currentCard = null;
    }
  };
}
