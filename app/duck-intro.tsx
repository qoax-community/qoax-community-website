"use client";

import { useEffect, useId, useRef, useState } from "react";
import styles from "./duck-intro.module.css";

function pickScenes(photos: string[], previous: string[]) {
  const unused = photos.filter((src) => !previous.includes(src));
  const candidates = [...(unused.length >= 3 ? unused : photos)];
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  return candidates.slice(0, 3);
}

// Original geometry from public/brand/qoax-duck-mono.svg.
function DuckGeometry() {
  return <>
    <path d="M-500 430V0A500 500 0 0 1 500 0V430H318.7V0A318.7 318.7 0 0 0 -318.7 0V430Z" />
    <circle cx="-27.4" cy="21" r="159.7" />
    <path d="M-318.7 430L-661.6 86.5L-840.3 264.6L-681.9 423L-825.7 566.8L-641.2 752.5Z" />
    <path d="M173.7 -403.3L361.3 -591L482.8 -469.5L398.9 -385.5L500 -282.4L398.2 -178.8Z" />
    <circle cx="391.2" cy="840.3" r="68.1" />
  </>;
}

export function DuckIntro({ className, photos }: { className?: string; photos: string[] }) {
  const root = useRef<HTMLDivElement>(null);
  const mark = useRef<SVGSVGElement>(null);
  const photoInset = useRef<SVGFEMorphologyElement>(null);
  const frame = useRef(0);
  const [ready, setReady] = useState(false);
  const [scenes, setScenes] = useState<string[]>([]);
  const id = useId();
  const maskId = `${id}-duck-mask`;
  const insetId = `${id}-duck-inset`;
  const shapeId = `${id}-duck-shape`;
  const clipId = `${id}-duck-clip`;

  useEffect(() => {
    const element = mark.current;
    if (!element) return;
    // Keep the holdback at two screen pixels when the duck resizes.
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) photoInset.current?.setAttribute("radius", String(2 * 1380 / entry.contentRect.width));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const initial = window.requestAnimationFrame(() => setScenes(pickScenes(photos, [])));
    return () => window.cancelAnimationFrame(initial);
  }, [photos]);

  useEffect(() => {
    const element = root.current;
    if (!element || !scenes.length) return;
    element.removeAttribute("data-failed");
    let active = true;
    let decoded = false;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      if (!active) return;
      const enabled = decoded && !motion.matches;
      setReady(enabled);
      element.toggleAttribute("data-ready", enabled);
      element.removeAttribute("data-play");
      window.cancelAnimationFrame(frame.current);
      if (enabled) {
        frame.current = window.requestAnimationFrame(() => {
          frame.current = window.requestAnimationFrame(() => {
            if (active && !motion.matches) element.setAttribute("data-play", "");
          });
        });
      }
    };
    motion.addEventListener("change", syncMotion);
    // Keep the clean mark until every local frame is ready. A failed image
    // leaves that static fallback in place instead of playing an empty reel.
    Promise.all(scenes.map((src) => {
      const image = new window.Image();
      image.src = src;
      return image.decode();
    }))
      .then(() => {
        if (!active) return;
        decoded = true;
        syncMotion();
      })
      .catch(() => {
        if (!active) return;
        setReady(false);
        element.removeAttribute("data-ready");
        element.removeAttribute("data-play");
        element.setAttribute("data-failed", "");
      });
    return () => {
      active = false;
      motion.removeEventListener("change", syncMotion);
      window.cancelAnimationFrame(frame.current);
    };
  }, [scenes]);

  const replay = () => {
    const element = root.current;
    if (!element?.hasAttribute("data-ready") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.cancelAnimationFrame(frame.current);
    element.removeAttribute("data-play");
    setScenes((previous) => pickScenes(photos, previous));
  };

  return (
    <div ref={root} className={`${className ?? ""} ${styles.intro}`} data-duck-intro="">
      <button type="button" className={styles.trigger} disabled={!ready} onClick={replay} onPointerEnter={(event) => { if (event.pointerType === "mouse") replay(); }} aria-label="Replay the duck intro">
        <svg ref={mark} className={styles.mark} viewBox="0 0 1380 1530" aria-hidden="true" focusable="false">
          <defs>
            {/* Original qoax-duck-mono.svg geometry, kept as vectors in this SVG.
                External SVG image/filter surfaces can show a faint rectangular
                edge when the browser rotates them on hover. */}
            <g id={shapeId} transform="translate(860 620)">
              <DuckGeometry />
            </g>
            <clipPath id={clipId} clipPathUnits="userSpaceOnUse" transform="translate(860 620)">
              <DuckGeometry />
            </clipPath>
            <filter id={insetId} x="0" y="0" width="1380" height="1530" filterUnits="userSpaceOnUse">
              <feMorphology ref={photoInset} in="SourceAlpha" operator="erode" radius="8" />
            </filter>
            <mask id={maskId} x="0" y="0" width="1380" height="1530" maskUnits="userSpaceOnUse" style={{ maskType: "alpha" }}>
              {/* Keep moving photos inside the solid edge, including its antialiasing. */}
              <use href={`#${shapeId}`} fill="white" filter={`url(#${insetId})`} />
            </mask>
          </defs>
          <use className={styles.shadow} href={`#${shapeId}`} fill="var(--brand-yellow)" />
          <use href={`#${shapeId}`} fill="#1C1C1A" />
          <g clipPath={`url(#${clipId})`}>
            <g mask={`url(#${maskId})`}>
              <g className={styles.reel}>
                {scenes.map((src, index) => (
                  <svg className={styles.scene} key={src} x={index * 1380} width="1380" height="1530" viewBox="0 0 1380 1530" overflow="hidden" data-mentor={src.endsWith("atanasoff48-205.jpg") || undefined}>
                    <image data-scene="" href={src} width="1380" height="1530" preserveAspectRatio="xMidYMid slice" />
                  </svg>
                ))}
              </g>
            </g>
          </g>
          <use className={styles.finish} href={`#${shapeId}`} fill="#1C1C1A" />
        </svg>
      </button>
    </div>
  );
}
