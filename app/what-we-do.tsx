import Link from "next/link";
import { ActionArrow } from "./action-icons";
import { ACADEMY_URL } from "./components";
import { SecHead } from "./editorial";
import ed from "./editorial.module.css";
import styles from "./what-we-do.module.css";

const services = [
  {
    title: "Academy",
    copy: "Children learn to code by making games they can play and share.",
    href: ACADEMY_URL,
    icon: (
      <g className={styles.cap}>
        <path d="M10 22v10q14 10 28 0V22" />
        <path fill="currentColor" d="m3 18 21-10 21 10-21 10Z" />
        <path stroke="white" d="m24 18 17 2" />
        <g className={styles.tassel}>
          <path d="M41 20v12" />
          <path fill="currentColor" d="m41 31-2 6h4Z" />
        </g>
      </g>
    ),
  },
  {
    title: "Events",
    copy: "We run hackathons and game jams where students turn ideas into working prototypes.",
    href: "/events",
    icon: (
      <>
        <rect x="6" y="9" width="36" height="33" rx="5" />
        <path d="M6 19h36M15 5v8M33 5v8" />
        <path className={styles.check} pathLength="1" strokeWidth="3" d="m17 30 5 5 10-11" />
      </>
    ),
  },
  {
    title: "Photography",
    copy: "We photograph the people on stage, in the audience and behind the scenes.",
    href: "#photos-title",
    icon: (
      <>
        <path d="M8 13h8l3-6h10l3 6h8a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V17a4 4 0 0 1 4-4Z" />
        <circle cx="24" cy="26" r="9" />
        <circle className={styles.lens} cx="24" cy="26" r="4.5" fill="currentColor" />
        <path d="M36 19h2" />
        <path className={styles.flash} d="m37 8 2-4m2 6 4-2" />
      </>
    ),
  },
  {
    title: "Filming and Streaming",
    copy: "We film talks and performances so people can watch live or catch up later.",
    href: "#streams",
    icon: (
      <>
        <rect x="4" y="16" width="26" height="22" rx="4" />
        <path d="m30 23 12-6v20l-12-6" />
        <path d="M14 22v10l8-5Z" fill="currentColor" />
        <path className={styles.wave} d="M23 11q6-5 12 0" />
        <path className={styles.wave} d="M19 7q10-9 20 0" />
      </>
    ),
  },
];

export function WhatWeDo() {
  return (
    <section id="what-we-do" className={ed.sec} aria-labelledby="what-title">
      <div className={ed.wrap}>
        <SecHead id="what-title" title="What we do" compact />
        <div className={styles.services}>
          {services.map(({ title, href, copy, icon }) => (
            <Link key={title} className={styles.service} href={href}>
              <svg aria-hidden="true" width="44" height="44" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
                {icon}
              </svg>
              <h3>{title}</h3>
              <p>{copy}</p>
              <ActionArrow />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
