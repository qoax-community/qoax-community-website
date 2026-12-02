import Link from "next/link";
import { Btn } from "./editorial";
import { DuckIntro } from "./duck-intro";
import { allAchievements } from "./archive-tree-data";
import { ContactForm } from "./contact-form";
import styles from "./home-intro.module.css";

const eventPhotos = [...new Set(allAchievements
  .filter((entry) => entry.kind === "event")
  .flatMap((entry) => [entry.image, ...(entry.gallery ?? []).map((image) => image.src)])
  .filter((src): src is string => !!src && /\.(jpe?g|png|webp)$/i.test(src)))];

export function HomeIntro() {
  return (
    <section className={styles.intro} aria-labelledby="intro-title">
      <div className={styles.inner}>
        <div className={styles.grid}>
          <div className={styles.statement}>
            <h1 id="intro-title">A community for<br />people who build.</h1>
            <p className={`${styles.lede} ${styles.desktopCopy}`}>Students, teachers and engineers learning by doing. We run <Link href="/events">hackathons and game jams</Link>, <Link href="/projects/internship-program-2026">mentor students</Link> and <Link href="/work">build software</Link>.</p>
            <p className={`${styles.lede} ${styles.mobileCopy}`}>We run <Link href="/events">hackathons and game jams</Link>, <Link href="/projects/internship-program-2026">mentor students</Link> and <Link href="/work">build software</Link>.</p>
            <div className={styles.actions}>
              <Btn href="#upcoming">Explore events <span aria-hidden="true">↓</span></Btn>
              <ContactForm className={styles.about} />
            </div>
          </div>
          <DuckIntro className={styles.art} photos={eventPhotos} />
        </div>
      </div>
    </section>
  );
}
