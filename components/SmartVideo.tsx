"use client";

import { useEffect, useRef, useState } from "react";

type SmartVideoProps = {
  src: string;
  className?: string;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  controls?: boolean;
  playsInline?: boolean;
  draggable?: boolean;
  poster?: string;
  /** When explicitly set to false, video stays paused even if visible (e.g. non-front deck cards). */
  active?: boolean;
  /** Prioritize loading immediately (e.g. above-the-fold hero front card). */
  priority?: boolean;
};

function shouldSaveData(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  if (nav.connection?.saveData) return true;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return true;
  }
  return false;
}

export default function SmartVideo({
  src,
  className,
  autoPlay = false,
  loop = true,
  muted = true,
  controls = false,
  playsInline = true,
  draggable,
  poster,
  active = true,
  priority = false,
}: SmartVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [shouldLoad, setShouldLoad] = useState(priority);
  const [isInView, setIsInView] = useState(priority);

  // Lazy-attach src only when near viewport AND active (prevents background stacked cards from decoding video)
  useEffect(() => {
    if (shouldLoad) return;
    if (!priority && !active) return;
    const el = videoRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShouldLoad(true);
      return;
    }

    const loadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          loadObserver.disconnect();
        }
      },
      { rootMargin: "180px 140px", threshold: 0.01 }
    );

    loadObserver.observe(el);
    return () => loadObserver.disconnect();
  }, [priority, active, shouldLoad]);

  // Track actual visibility to play/pause cleanly
  useEffect(() => {
    const el = videoRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsInView(true);
      return;
    }

    const playObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsInView(entry.isIntersecting && entry.intersectionRatio >= 0.2);
      },
      { threshold: [0, 0.2] }
    );

    playObserver.observe(el);
    return () => playObserver.disconnect();
  }, []);

  // Control play/pause based on visibility, active prop, tab visibility, and reduced motion / save-data
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    const syncPlayback = () => {
      const canAutoPlay =
        autoPlay &&
        active &&
        shouldLoad &&
        isInView &&
        !document.hidden &&
        !shouldSaveData();

      if (canAutoPlay) {
        el.play().catch(() => {
          // Ignore mobile autoplay restrictions
        });
      } else if (!el.paused) {
        el.pause();
      }
    };

    syncPlayback();

    const handleVisibility = () => syncPlayback();
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [autoPlay, active, shouldLoad, isInView]);

  return (
    <video
      ref={videoRef}
      src={shouldLoad ? src : undefined}
      poster={poster}
      loop={loop}
      muted={muted}
      controls={controls}
      playsInline={playsInline}
      draggable={draggable}
      preload={priority ? "auto" : shouldLoad ? "metadata" : "none"}
      className={className}
    />
  );
}
