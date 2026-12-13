import { SchoolDirectory } from "./school-directory";
import Link from "next/link";
import { ContactForm } from "./contact-form";
import { CONTACT_EMAIL } from "./components";
import ed from "./editorial.module.css";
import styles from "./community-section.module.css";

export function SchoolNetwork() {
  return (
    <section className={styles.network} aria-labelledby="schools-title" id="schools">
      <div className={ed.wrap}>
        <div className={styles.heading}>
          <div className={styles.introduction}>
            <h2 id="schools-title">Schools we’ve worked with</h2>
            <p className={styles.desktopCopy}>Schools we work with through student events, internships and Qoax Academy classes.</p>
            <p className={styles.mobileCopy}>Student events, internships and Qoax Academy classes.</p>
          </div>
          <Link className={styles.textLink} href="/schools">About the network <span aria-hidden="true">→</span></Link>
        </div>
        <SchoolDirectory />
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
          <p>Bring a coding class to your school or talk to us about organising, photographing or streaming your event.</p>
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
