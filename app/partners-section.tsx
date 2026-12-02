"use client";

import Image from "next/image";
import { useState } from "react";
import { collaborators } from "./partners-data";
import { siteAsset } from "./site-path";
import ed from "./editorial.module.css";
import styles from "./partners.module.css";

export function PartnersSection() {
  const [paused, setPaused] = useState(false);

  return (
    <section className={`${ed.sec} ${styles.section}`} aria-labelledby="partners-title" id="partners" data-paused={paused}>
      <div className={`${ed.wrap} ${styles.heading}`}>
        <h2 id="partners-title">Clients and partners</h2>
        <button className={styles.pause} type="button" aria-label={paused ? "Play logo animation" : "Pause logo animation"} aria-pressed={paused} onClick={() => setPaused(!paused)}>
          {paused ? "Play logos" : "Pause logos"}
        </button>
      </div>
      <div className={styles.marquee} onPointerDown={(event) => { if (event.pointerType === "touch" && event.target instanceof Element && !event.target.closest("a")) setPaused(!paused); }}>
        <div className={styles.track}>
          {[false, true].map((duplicate) => (
            <ul className={styles.logos} key={String(duplicate)} aria-label={duplicate ? undefined : "Organisations we’ve worked with"} aria-hidden={duplicate || undefined} inert={duplicate || undefined}>
              {collaborators.map((partner) => {
                const logo = (
                  <Image className={`${styles.logo}${partner.darkLogoSurface ? ` ${styles.whiteLogo}` : ""}${partner.invertedLogo ? ` ${styles.invertedLogo}` : ""}`} src={siteAsset(partner.logo)} alt={partner.name} width={168} height={72} sizes="168px" loading="eager" />
                );
                return (
                  <li key={partner.name} title={`${partner.name} - ${partner.role}`} lang={partner.lang}>
                    {partner.href && !duplicate ? <a className={styles.brand} href={partner.href} rel="noreferrer">{logo}<span className={styles.srOnly}>{partner.role}</span></a> : <span className={styles.brand}>{logo}<span className={styles.srOnly}>{partner.role}</span></span>}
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
