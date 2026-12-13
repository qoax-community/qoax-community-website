"use client";

import Image from "next/image";
import { createContext, useContext, useId, useRef, useState, type ReactNode } from "react";
import type { GalleryImage } from "./archive-tree-data";
import { MoreChevron } from "./action-icons";
import ed from "./editorial.module.css";
import site from "./site.module.css";
import styles from "./photo-viewer.module.css";

const OpenPhoto = createContext<((src: string) => boolean) | null>(null);

const previewCount = 3;

export function PhotoGallery({ images }: { images: GalleryImage[] }) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const grid = useRef<HTMLDivElement>(null);

  function toggle() {
    setExpanded(!expanded);
    requestAnimationFrame(() => {
      if (expanded) grid.current?.scrollIntoView({ block: "nearest" });
      else grid.current?.querySelectorAll("a")[previewCount]?.focus({ preventScroll: true });
    });
  }

  return (
    <>
      <div id={id} ref={grid} className={site.gallery}>
        {images.map((image, index) => (
          <figure key={image.src} hidden={!expanded && index >= previewCount} className={index >= previewCount ? ed.revealed : undefined}>
            <div style={image.aspectRatio ? { aspectRatio: image.aspectRatio } : undefined}>
              <PhotoLink src={image.src}>
                <Image src={image.src} alt={image.alt} fill sizes="(max-width: 720px) 100vw, 320px"
                  style={image.thumbnail ? { transform: `scale(${image.thumbnail.scale})`, transformOrigin: image.thumbnail.origin } : undefined}
                />
              </PhotoLink>
            </div>
            {image.caption && <figcaption>{image.caption}</figcaption>}
          </figure>
        ))}
      </div>
      {images.length > previewCount && (
        <div className={styles.more}>
          <span role="status">Showing {expanded ? images.length : previewCount} of {images.length} photos</span>
          <button type="button" className={ed.btnGhost} aria-controls={id} aria-expanded={expanded} onClick={toggle}>
            {expanded ? "Show less" : "Show more"} <MoreChevron />
          </button>
        </div>
      )}
    </>
  );
}

/** Leave the original link available without JavaScript and for modified clicks. */
export function PhotoLink({ src, children }: { src?: string; children: ReactNode }) {
  const open = useContext(OpenPhoto);
  if (!src || !open) return children;
  return (
    <a className={styles.link} href={src} aria-haspopup="dialog" onClick={(event) => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.currentTarget.focus({ preventScroll: true });
      if (open(src)) event.preventDefault();
    }}>
      {children}
      <svg className={styles.expand} aria-hidden="true" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 5h5v5m0-5-5 5" />
        <path d="M10 19H5v-5m0 5 5-5" />
      </svg>
    </a>
  );
}

export function PhotoViewer({ photos, children }: { photos: GalleryImage[]; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  if (!photos.length) return children;
  const photo = index === null ? undefined : photos[index];

  function open(src: string) {
    const position = photos.findIndex((image) => image.src === src);
    if (position < 0 || !dialog.current?.showModal) return false;
    setIndex(position);
    dialog.current.showModal();
    return true;
  }

  function move(delta: number) {
    setIndex((current) => current === null ? null : (current + delta + photos.length) % photos.length);
  }

  return (
    <OpenPhoto.Provider value={open}>
      {children}
      <dialog
        className={styles.viewer}
        ref={dialog}
        aria-label="Photo viewer"
        onClose={(event) => {
          // A queued close event can arrive after another photo has reopened the dialog.
          if (!event.currentTarget.open) setIndex(null);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(event) => {
          if (event.altKey || event.ctrlKey || event.metaKey) return;
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            move(event.key === "ArrowRight" ? 1 : -1);
          }
        }}
      >
        <div className={styles.toolbar}>
          <span role="status" aria-atomic="true">{index !== null && `${index + 1} of ${photos.length}`}</span>
          {photos.length > 1 && <>
            <button type="button" onClick={() => move(-1)} aria-label="Previous photo">←</button>
            <button type="button" onClick={() => move(1)} aria-label="Next photo">→</button>
          </>}
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close photo viewer">×</button>
        </div>
        {photo && (
          <div className={styles.frame}
            onTouchStart={({ touches }) => {
              touch.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
            }}
            onTouchCancel={() => { touch.current = null; }}
            onTouchEnd={({ changedTouches }) => {
              const start = touch.current;
              touch.current = null;
              if (!start) return;
              const dx = changedTouches[0].clientX - start.x;
              const dy = changedTouches[0].clientY - start.y;
              if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
            }}
          >
            <Image key={photo.src} src={photo.src} alt={photo.alt} fill sizes="100vw" loading="eager" />
          </div>
        )}
        {photo?.caption && <p className={styles.caption}>{photo.caption}</p>}
      </dialog>
    </OpenPhoto.Provider>
  );
}
