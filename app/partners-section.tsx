import Image from "next/image";
import { SecHead } from "./editorial";
import { collaborators } from "./partners-data";
import { siteAsset } from "./site-path";
import ed from "./editorial.module.css";
import styles from "./partners.module.css";

export function PartnersSection() {
  return (
    <section className={ed.sec} aria-labelledby="partners-title" id="partners">
      <div className={ed.wrap}>
        <SecHead
          id="partners-title"
          title="Partners and clients"
          copy="Organisations we’ve worked with across technology, education, culture and events."
        />
        <ul className={styles.grid}>
          {collaborators.map((partner) => {
            const content = (
              <>
                <div className={`${styles.logo}${partner.darkLogoSurface ? ` ${styles.darkLogo}` : ""}`}>
                  <Image src={siteAsset(partner.logo)} alt={`${partner.name} logo`} width={180} height={80} />
                </div>
                <span className={ed.schoolName} lang={partner.lang}>{partner.name}</span>
                <span className={ed.schoolNote}>{partner.role}</span>
              </>
            );
            return (
              <li key={partner.name}>
                {partner.href ? (
                  <a className={`${ed.school} ${styles.card}`} href={partner.href} rel="noreferrer">{content}</a>
                ) : (
                  <div className={`${ed.school} ${styles.card}`}>{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
