import { Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { ProjectDemoVideo } from '../types/portfolio.ts';

interface PlayerRegistration {
  ratio: number;
  visible: boolean;
  manualPaused: boolean;
  onActiveChange: (shouldPlay: boolean) => void;
}

const registrations = new Map<string, PlayerRegistration>();
let activePlayerId: string | null = null;
let manualSelectedId: string | null = null;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function rebalanceActivePlayer() {
  const reducedMotion = prefersReducedMotion();

  if (manualSelectedId) {
    const manual = registrations.get(manualSelectedId);
    if (!manual || !manual.visible || manual.manualPaused) {
      manualSelectedId = null;
    } else {
      activePlayerId = manualSelectedId;
      for (const [id, reg] of registrations.entries()) {
        reg.onActiveChange(id === activePlayerId);
      }
      return;
    }
  }

  if (reducedMotion) {
    activePlayerId = null;
    for (const reg of registrations.values()) {
      reg.onActiveChange(false);
    }
    return;
  }

  let bestId: string | null = null;
  let bestRatio = 0;

  for (const [id, reg] of registrations.entries()) {
    if (reg.visible && !reg.manualPaused && reg.ratio > bestRatio) {
      bestRatio = reg.ratio;
      bestId = id;
    }
  }

  activePlayerId = bestId;
  for (const [id, reg] of registrations.entries()) {
    reg.onActiveChange(id === activePlayerId);
  }
}

interface DemoVideoPlayerProps {
  title: string;
  domainLabel: string;
  demoVideo?: ProjectDemoVideo;
  fallbackImage?: string;
}

const MODE_LABELS: Record<ProjectDemoVideo['mode'], string> = {
  scroll: 'Rolagem completa',
  walkthrough: 'Navegação por etapas',
  pan: 'Vista panorâmica',
};

export function DemoVideoPlayer({
  title,
  domainLabel,
  demoVideo,
  fallbackImage,
}: DemoVideoPlayerProps) {
  const instanceId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [shouldPlay, setShouldPlay] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [inViewEver, setInViewEver] = useState(false);
  const [progress, setProgress] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    if (!demoVideo) return;

    const reg: PlayerRegistration = {
      ratio: 0,
      visible: false,
      manualPaused: false,
      onActiveChange: (active) => setShouldPlay(active),
    };
    registrations.set(instanceId, reg);

    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      return () => {
        registrations.delete(instanceId);
        if (activePlayerId === instanceId) activePlayerId = null;
        if (manualSelectedId === instanceId) manualSelectedId = null;
        rebalanceActivePlayer();
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const current = registrations.get(instanceId);
        if (!current) return;

        const isVisible = entry.isIntersecting && entry.intersectionRatio >= 0.35;
        current.ratio = entry.intersectionRatio;
        current.visible = isVisible;

        if (entry.isIntersecting) {
          setInViewEver(true);
        } else {
          // Reset manual pause once scrolled out so next visit plays naturally
          current.manualPaused = false;
          if (manualSelectedId === instanceId) {
            manualSelectedId = null;
          }
        }
        rebalanceActivePlayer();
      },
      {
        threshold: [0, 0.2, 0.35, 0.55, 0.75, 0.9],
      }
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      registrations.delete(instanceId);
      if (activePlayerId === instanceId) activePlayerId = null;
      if (manualSelectedId === instanceId) manualSelectedId = null;
      rebalanceActivePlayer();
    };
  }, [demoVideo, instanceId]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || videoFailed) return;

    if (shouldPlay) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setIsPlaying(false);
        });
      }
    } else {
      video.pause();
    }
  }, [shouldPlay, videoFailed]);

  const handleTogglePlay = () => {
    const reg = registrations.get(instanceId);
    if (!reg) return;

    if (shouldPlay && isPlaying) {
      reg.manualPaused = true;
      if (manualSelectedId === instanceId) manualSelectedId = null;
      rebalanceActivePlayer();
    } else {
      reg.manualPaused = false;
      reg.visible = true;
      reg.ratio = Math.max(reg.ratio, 0.5);
      manualSelectedId = instanceId;
      rebalanceActivePlayer();
    }
  };

  const handleRestart = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    setProgress(0);
    const reg = registrations.get(instanceId);
    if (reg) {
      reg.manualPaused = false;
      reg.visible = true;
      reg.ratio = Math.max(reg.ratio, 0.5);
      manualSelectedId = instanceId;
      rebalanceActivePlayer();
    }
  };

  const posterSrc = demoVideo?.posterUrl || fallbackImage || '';

  return (
    <div
      ref={containerRef}
      className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-white/[0.09] dark:bg-[#0B0F17]"
    >
      {/* Clean Real-Site Frame Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50/90 px-3.5 py-2.5 dark:border-white/[0.07] dark:bg-[#0D131F]">
        <div className="min-w-0 flex items-center gap-2">
          <span className="truncate font-mono text-[11px] font-medium text-slate-600 dark:text-slate-300">
            {domainLabel}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {demoVideo && (
            <span className="hidden font-mono text-[11px] text-slate-500 dark:text-slate-400 sm:inline tabular-nums">
              {demoVideo.captureWidth}×{demoVideo.captureHeight} ·{' '}
              {MODE_LABELS[demoVideo.mode]}
            </span>
          )}

          {demoVideo && !videoFailed && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={
                  isPlaying
                    ? `Pausar demonstração de ${title}`
                    : `Reproduzir demonstração de ${title}`
                }
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:border-blue-500/40 hover:text-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:text-blue-400"
              >
                {isPlaying ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={handleRestart}
                aria-label={`Reiniciar demonstração de ${title}`}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:border-blue-500/40 hover:text-blue-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:text-blue-400"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Captured Video / Poster Stage */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-[#080C14]">
        {demoVideo && !videoFailed ? (
          <video
            ref={videoRef}
            poster={posterSrc}
            muted
            loop
            playsInline
            preload={inViewEver ? 'auto' : 'metadata'}
            aria-label={`Demonstração em vídeo da página real de ${title}`}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onTimeUpdate={(e) => {
              const el = e.currentTarget;
              if (el.duration > 0) {
                setProgress(Math.min(100, (el.currentTime / el.duration) * 100));
              }
            }}
            onError={() => setVideoFailed(true)}
            className="h-full w-full object-cover object-top"
          >
            <source src={demoVideo.webmUrl} type="video/webm" />
            <source src={demoVideo.mp4Url} type="video/mp4" />
          </video>
        ) : (
          <img
            src={posterSrc}
            alt={`Captura real da interface de ${title}`}
            loading="lazy"
            className="h-full w-full object-cover object-top"
          />
        )}

        {/* Hairline Progress Track */}
        {demoVideo && !videoFailed && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-slate-900/10 dark:bg-white/10"
          >
            <div
              className="h-full bg-blue-600 transition-[width] duration-150 ease-linear dark:bg-blue-400"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
