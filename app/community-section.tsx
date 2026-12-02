import Image from "next/image";
import Link from "next/link";
import { ContactForm } from "./contact-form";
import { schoolPartners } from "./schools-data";
import { siteAsset } from "./site-path";
import { CONTACT_EMAIL } from "./components";
import ed from "./editorial.module.css";
import styles from "./community-section.module.css";

export function SchoolNetwork() {
  return (
    <section className={styles.network} aria-labelledby="schools-title" id="schools">
      <div className={ed.wrap}>
        <div className={styles.heading}>
          <h2 id="schools-title">Schools we’ve worked with</h2>
          <div className={styles.introduction}>
            <p className={styles.desktopCopy}>Schools we work with through student events, internships and Qoax Academy classes.</p>
            <p className={styles.mobileCopy}>Student events, internships and Qoax Academy classes.</p>
            <Link className={styles.textLink} href="/schools">About the network <span aria-hidden="true">→</span></Link>
          </div>
        </div>
        <ul className={styles.schools}>
          {schoolPartners.map((school) => {
            const linked = "href" in school && school.href;
            const lastSpace = school.name.lastIndexOf(" ");
            const content = (
              <>
                <span className={styles.logo}>
                  <Image alt={`${school.name} logo`} src={siteAsset(school.logo)} width={180} height={72} sizes="(max-width: 600px) 104px, 160px" />
                </span>
                <span className={styles.details}>
                  <span className={styles.name}>{linked ? <>{school.name.slice(0, lastSpace + 1)}<span className={styles.linkEnd}>{school.name.slice(lastSpace + 1)}<span className={styles.arrow} aria-hidden="true">→</span></span></> : school.name}</span>
                  <span className={styles.note}>{school.note}</span>
                </span>
              </>
            );
            return (
              <li key={school.name}>
                {linked ? <Link className={styles.school} href={linked}>{content}</Link> : <div className={styles.school}>{content}</div>}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function CommunityContact() {
  return (
    <section className={styles.contact} aria-labelledby="community-contact-title" id="community-contact">
      <div className={`${ed.wrap} ${styles.contactInner}`}>
        <h2 id="community-contact-title">Have an idea?<br />Let’s talk.</h2>
        <div className={styles.contactContent}>
          <p>Host an event, connect your school or build software with us.</p>
          <ContactForm className={styles.contactButton} label="Start a conversation" />
          <div className={styles.direct}>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            <a href="tel:+359889231578">+359 889 231 578</a>
          </div>
        </div>
      </div>
    </section>
  );
}
