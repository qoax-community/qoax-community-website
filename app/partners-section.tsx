"use client";

import Image from "next/image";
import { useState } from "react";
import { collaborators } from "./partners-data";
import { siteAsset } from "./site-path";
import ed from "./editorial.module.css";
import styles from "./partners.module.css";

export function PartnersSection() {
  const [paused, setPaused] = useState(false);
  const [expanded, setExpanded] = useState(false);

  return (
    <section className={`${ed.sec} ${styles.section}`} aria-labelledby="partners-title" id="partners" data-paused={paused} data-expanded={expanded}>
      <div className={`${ed.wrap} ${styles.heading}`}>
        <h2 id="partners-title">Clients and partners</h2>
        {!expanded && <button className={styles.pause} type="button" aria-label={paused ? "Play logo animation" : "Pause logo animation"} aria-pressed={paused} onClick={() => setPaused(!paused)}>
          {paused ? "Play logos" : "Pause logos"}
        </button>}
        <button className={styles.toggle} type="button" aria-expanded={expanded} aria-controls="partner-logos" onClick={() => setExpanded(!expanded)}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => <rect key={i} x={i % 2 * 8 + 1} y={Math.floor(i / 2) * 8 + 1} width="6" height="6" rx="1" />)}
          </svg>
          {expanded ? "Collapse" : `View all ${collaborators.length}`}
        </button>
      </div>
      <div id="partner-logos" className={expanded ? ed.wrap : styles.marquee} onPointerDown={(event) => { if (!expanded && event.pointerType === "touch" && event.target instanceof Element && !event.target.closest("a")) setPaused(!paused); }}>
        <div className={styles.track}>
          {(expanded ? [false] : [false, true]).map((duplicate) => (
            <ul className={styles.logos} key={String(duplicate)} aria-label={duplicate ? undefined : "Organisations we’ve worked with"} aria-hidden={duplicate || undefined} inert={duplicate || undefined}>
              {collaborators.map((partner) => {
                const logo = (
                  <Image className={`${styles.logo}${partner.darkLogoSurface ? ` ${styles.whiteLogo}` : ""}${partner.invertedLogo ? ` ${styles.invertedLogo}` : ""}`} src={siteAsset(partner.logo)} alt={partner.name} width={168} height={72} sizes="168px" loading="eager" />
                );
                return (
                  <li key={partner.name} title={`${partner.name} - ${partner.role}`} lang={partner.lang}>
                    {partner.href && !duplicate ? <a className={styles.brand} href={partner.href} rel="noreferrer">{logo}<span className={styles.srOnly}>{partner.role}</span></a> : <span className={styles.brand}>{logo}<span className={styles.srOnly}>{partner.role}</span></span>}
                    {expanded && <div className={styles.caption}><strong>{partner.name}</strong><span lang="en">{partner.role}</span></div>}
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
