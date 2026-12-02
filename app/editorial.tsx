import type { ReactNode } from "react";
import Link from "next/link";
import type { ArchiveEntry } from "./archive-data";
import { kindLabels } from "./archive-tree-data";
import { CONTACT_EMAIL, SiteFooter, SiteHeader } from "./components";
import { authors, readingTime, shortDate, type Post } from "./blog-data";
import { parseInline, type Block, type Inline } from "./journal-markdown";
import ed from "./editorial.module.css";

/* ---------- Inline Markdown ---------- */

function renderInline(inline: Inline, key: number) {
  switch (inline.kind) {
    case "strong":
      // Bold text may wrap a link, e.g. **[Title](/path)**.
      return <strong key={key}>{parseInline(inline.text).map(renderInline)}</strong>;
    case "em":
      return <em key={key}>{inline.text}</em>;
    case "code":
      return <code key={key}>{inline.text}</code>;
    case "link":
      return inline.href.startsWith("/") || inline.href.startsWith("#") || inline.href.startsWith("mailto:") ? (
        <Link href={inline.href} key={key}>{inline.text}</Link>
      ) : (
        <a href={inline.href} key={key} rel="noreferrer">{inline.text}</a>
      );
    default:
      return inline.text;
  }
}

/** Renders a parsed inline run, or a Markdown string with links, bold, italic, and code. */
export function Inlines({ source }: { source: string | Inline[] }) {
  const inlines = typeof source === "string" ? parseInline(source) : source;
  return <>{inlines.map(renderInline)}</>;
}

export function ContentBlock({ block }: { block: Block }) {
  if (block.type === "bg") {
    return (
      <div className={ed.bgVersion} lang="bg">
        <p className={ed.bgLabel}>На български</p>
        {block.blocks.map((inner, index) => <ContentBlock block={inner} key={index} />)}
      </div>
    );
  }
  if (block.type === "list") {
    return <ul>{block.items.map((item, index) => <li key={index}><Inlines source={item} /></li>)}</ul>;
  }
  if (block.type === "quote") {
    return <blockquote className={ed.quote} lang={block.lang}><Inlines source={block.inlines} /></blockquote>;
  }
  return <p lang={block.lang}><Inlines source={block.inlines} /></p>;
}

/* ---------- Page shell ---------- */

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className={ed.page}>
      <SiteHeader />
      <main className={ed.main} id="main-content">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

/* ---------- Buttons ---------- */

type BtnVariant = "solid" | "ghost" | "light" | "amber";

const btnClass: Record<BtnVariant, string> = {
  solid: ed.btn,
  ghost: ed.btnGhost,
  light: ed.btnLight,
  amber: ed.btnAmber,
};

export function Btn({
  href,
  children,
  variant = "solid",
  small = false,
}: {
  href: string;
  children: ReactNode;
  variant?: BtnVariant;
  small?: boolean;
}) {
  const className = `${btnClass[variant]}${small ? ` ${ed.btnSmall}` : ""}`;
  const external = href.startsWith("http") || href.startsWith("mailto:");
  if (external) {
    return (
      <a className={className} href={href} rel={href.startsWith("http") ? "noreferrer" : undefined} target={href.startsWith("http") ? "_blank" : undefined}>
        {children}
      </a>
    );
  }
  return (
    <Link className={className} href={href}>
      {children}
    </Link>
  );
}

/* ---------- Section head ---------- */

export function SecHead({
  title,
  copy,
  action,
  id,
  compact = false,
}: {
  title: ReactNode;
  copy?: string;
  action?: ReactNode;
  id?: string;
  compact?: boolean;
}) {
  return (
    <div className={`${ed.secHead}${compact ? ` ${ed.secHeadCompact}` : ""}`}>
      <div>
        <h2 id={id}>{title}</h2>
        {copy && <p>{copy}</p>}
      </div>
      {action && <div className={ed.secHeadAction}>{action}</div>}
    </div>
  );
}

/* ---------- Ruled rows for records ---------- */

export function RecordRow({ entry, compact = false }: { entry: ArchiveEntry; compact?: boolean }) {
  // Keep date and year separate so the narrow layout can place them on one line.
  const split = entry.year.match(/^(.+)\s(\d{4})$/);
  const date = entry.calendar ? entry.calendar.join(" ") : split?.[1] ?? entry.year;
  const year = entry.calendar ? entry.year.match(/\d{4}/)?.[0] : split?.[2];
  const uncertainDates = entry.facts?.some(([label, value]) => label === "Dates" && value === "Under discussion");
  return (
    <Link className={`${ed.row}${compact ? ` ${ed.rowCompact}` : ""}`} href={`/projects/${entry.slug}`}>
      <div className={ed.rowDate}>
        {entry.startsAt ? <time dateTime={entry.startsAt.slice(0, 10)}>{date}</time> : date}
        {year && <small>{year}</small>}
      </div>
      <div>
        <h3 className={ed.rowTitle}>{entry.title}</h3>
        <p className={ed.rowExcerpt}>{entry.summary}</p>
      </div>
      <div className={`${ed.rowMeta}${uncertainDates ? ` ${ed.rowMetaDates}` : ""}`}>
        <span className={entry.state === "growing" && entry.kind === "event" ? ed.rowStatusLive : ed.rowStatus}>
          {uncertainDates ? "Dates under discussion" : entry.signal ?? kindLabels[entry.kind]}
        </span>
        <small>{entry.location ?? entry.partner}</small>
      </div>
    </Link>
  );
}

/* ---------- Journal cards and bylines ---------- */

export function Ava({ authorSlug, large = false }: { authorSlug: keyof typeof authors; large?: boolean }) {
  const author = authors[authorSlug];
  const amber = authorSlug === "qoax-community";
  return (
    <span aria-hidden="true" className={`${amber ? ed.avaAmber : ed.ava}${large ? ` ${ed.avaLarge}` : ""}`}>
      {author.initials}
    </span>
  );
}

export function Byline({ post, withDate = true }: { post: Post; withDate?: boolean }) {
  const author = authors[post.authorSlug];
  return (
    <div className={ed.byline}>
      <Ava authorSlug={post.authorSlug} />
      <span>
        {author.name}
        {withDate && <small><time dateTime={post.published}>{shortDate(post.published)}</time>, {readingTime(post)} min read</small>}
      </span>
    </div>
  );
}

export function PostCard({ post }: { post: Post }) {
  return (
    <Link className={ed.post} href={`/blog/${post.slug}`}>
      <span className={ed.mono}>{post.category}</span>
      <h3 className={ed.postTitle}>{post.title}</h3>
      <p className={ed.postExcerpt}>{post.excerpt}</p>
      <Byline post={post} />
    </Link>
  );
}

export function PostRow({ post }: { post: Post }) {
  const author = authors[post.authorSlug];
  return (
    <Link className={`${ed.row} ${ed.jrow}`} href={`/blog/${post.slug}`}>
      <div className={ed.rowDate}>
        <time dateTime={post.published}>{shortDate(post.published)}</time>
        <small>{`${readingTime(post)} min read`}</small>
      </div>
      <div>
        <h3 className={ed.rowTitle}>{post.title}</h3>
        <p className={ed.rowExcerpt}>{post.excerpt}</p>
      </div>
      <div className={ed.rowMeta}>{post.category}</div>
      <div className={ed.byline}>
        <Ava authorSlug={post.authorSlug} />
        <span>{author.name}</span>
      </div>
    </Link>
  );
}

/* ---------- Page header for interior pages ---------- */

export function PageHead({
  title,
  copy,
  aside,
  crumbs,
  links,
}: {
  title: ReactNode;
  copy?: string;
  aside?: ReactNode;
  crumbs?: ReactNode;
  links?: ReadonlyArray<{ href: string; label: string }>;
}) {
  return (
    <header className={ed.wrap}>
      {crumbs}
      <div className={ed.head}>
        <div>
          <h1>{title}</h1>
        </div>
        {(copy || aside) && (
          <div className={ed.headAside}>
            {copy && <p className={ed.headCopy}>{copy}</p>}
            {aside}
          </div>
        )}
      </div>
      {links && links.length > 0 && (
        <nav className={ed.pageLinks} aria-label="On this page">
          {links.map((link) => <a href={link.href} key={link.href}>{link.label}<span aria-hidden="true">↓</span></a>)}
        </nav>
      )}
    </header>
  );
}

/* ---------- Closing CTA ---------- */

export function Cta({
  title = "Want to host an event with us, or bring your school on board?",
  copy = "Write to us. We answer every message, and we publish what we do.",
  secondary,
}: {
  title?: ReactNode;
  copy?: string;
  secondary?: ReactNode;
}) {
  return (
    <section className={ed.cta}>
      <div className={`${ed.wrap} ${ed.ctaInner}`}>
        <div>
          <h2>{title}</h2>
          <p>{copy}</p>
        </div>
        <div className={ed.ctaActions}>
          {secondary ?? <Btn href="/about" variant="ghost">About Qoax</Btn>}
          <Btn href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</Btn>
        </div>
      </div>
    </section>
  );
}
