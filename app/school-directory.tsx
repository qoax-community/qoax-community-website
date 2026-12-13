"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { schoolPartners } from "./schools-data";
import { siteAsset } from "./site-path";
import styles from "./community-section.module.css";

const filters = ["All", "Academy", "Events", "Internships"] as const;

export function SchoolDirectory() {
  const [filter, setFilter] = useState<typeof filters[number]>("All");
  const visible = schoolPartners.filter(({ activities }) =>
    filter === "All" || activities.some((activity) => activity === filter)
  );

  return (
    <>
      <div className={styles.filters} role="group" aria-label="Filter schools by activity">
        {filters.map((label) => (
          <button type="button" key={label} aria-pressed={filter === label} onClick={() => setFilter(label)}>
            {label}
          </button>
        ))}
        <span role="status">{visible.length} of {schoolPartners.length} schools</span>
      </div>
      <ul className={styles.schools}>
        {visible.map((school) => {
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
    </>
  );
}
