import Link from "next/link";
import { Btn } from "./editorial";
import { DuckIntro } from "./duck-intro";
import { allAchievements } from "./archive-tree-data";
import { ContactForm } from "./contact-form";
import { ActionArrow } from "./action-icons";
import { ACADEMY_URL } from "./components";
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
            <p className={`${styles.lede} ${styles.desktopCopy}`}>Students write their first lines of code at <a href={ACADEMY_URL}>Qoax Academy</a> and build games together at our <Link href="/events">hackathons and game jams</Link>. We capture the work in <Link href="#photos-title">photos</Link> and <Link href="#streams">live broadcasts</Link>.</p>
            <p className={`${styles.lede} ${styles.mobileCopy}`}>We teach coding, run <Link href="/events">hackathons and game jams</Link>, and share them <Link href="#streams">live</Link>.</p>
            <div className={styles.actions}>
              <Btn href="#upcoming">Explore events <ActionArrow down /></Btn>
              <ContactForm className={styles.about} />
            </div>
          </div>
          <DuckIntro className={styles.art} photos={eventPhotos} />
        </div>
      </div>
    </section>
  );
}
