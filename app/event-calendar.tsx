"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { calendarMonths } from "./event-lists";
import { ActionArrow } from "./action-icons";
import styles from "./event-calendar.module.css";

type Months = ReturnType<typeof calendarMonths>;
type CalendarEvent = Months[number]["events"][number];

function includesDay(event: CalendarEvent, day: number) {
  return day >= event.first && day <= event.last;
}

export function EventCalendar({ months }: { months: Months }) {
  return months.map((month) => <Month key={month.label} month={month} />);
}

function Month({ month }: { month: Months[number] }) {
  const [active, setActive] = useState<CalendarEvent | number>();
  const group = useRef<HTMLDivElement>(null);
  const { label, days, events } = month;

  return (
    <div ref={group} className={styles.month} role="group" aria-label={label}>
      <div className={styles.heading}>
        <strong>{label}</strong>
        <div className={styles.strip}>
          {Array.from({ length: days }, (_, i) => {
            const day = i + 1;
            const matches = events.filter((event) => includesDay(event, day));
            if (!matches.length) return <span key={day} aria-hidden="true">{day}</span>;
            const selected = typeof active === "number" ? active === day : active && includesDay(active, day);
            return (
              <span key={day} className={selected ? styles.selected : styles.busy}>
                <button type="button" aria-label={`${day} ${label}, ${matches.map((event) => event.title).join(", ")}`}
                  onMouseEnter={() => setActive(day)} onMouseLeave={() => setActive(undefined)}
                  onFocus={() => setActive(day)} onBlur={() => setActive(undefined)}
                  onClick={() => group.current?.querySelectorAll<HTMLAnchorElement>("a")[events.indexOf(matches[0])]?.focus()}>
                  {day}
                </button>
              </span>
            );
          })}
        </div>
      </div>
      {events.map((event) => (
        <Link key={event.slug} className={styles.event} href={event.href}
          data-highlight={(typeof active === "number" ? includesDay(event, active) : active === event) || undefined}
          onMouseEnter={() => setActive(event)} onMouseLeave={() => setActive(undefined)}
          onFocus={() => setActive(event)} onBlur={() => setActive(undefined)}>
          <time dateTime={event.iso}>
            {event.first === event.last ? event.first : `${event.first}–${event.last}`}
            <small>{event.weekdays}</small>
          </time>
          <div className={styles.info}>
            <h3>{event.title}</h3>
            <span>{event.place}</span>
            {event.summary && <p>{event.summary}</p>}
          </div>
          <span className={styles.status}>{event.status}</span>
          <ActionArrow />
        </Link>
      ))}
    </div>
  );
}
