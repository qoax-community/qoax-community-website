# Qoax public website design

Apply the design triad separately: ergonomics (understand and complete the task), aesthetics (identity, composition and attention) and readability (recognise, scan and understand content). These checks are maintained in `/Users/emilmomchev/.codex/skills/ui-ux-pro-max/references/design-triad.md`.

Keep warm paper, dark ink, the existing system sans font and restrained brand-yellow accents. Page titles have a stronger scale than section headings, which in turn lead card and row titles. Do not promote every component to a hero or add invented impact metrics.

Shared components live in `editorial.tsx` and `editorial.module.css`; project and legal templates also use `site.module.css`. Refine these shared patterns before adding page-specific overrides.

Record rows are full-card links with a persistent quiet title underline and inset keyboard focus. On phones, date and year sit together and status/location remain visible. Section shortcuts use real hash destinations with space below the sticky header.

Controls generally have at least 44 CSS-pixel height. Menus scroll internally on short viewports. The journal keeps a visible search label, result count and clear-search recovery. Internal direction arrows use →; external destinations may use ↗.

School logos keep original proportions and a capped display size. The homepage network uses open columns on desktop and a consistent logo/text row for every school on phones, including wide wordmarks. Only genuine school links receive an arrow, hover underline and focus outline. The written name remains legible independently of tiny text embedded in a logo. The dedicated schools page retains its existing layouts.

The home opening uses a finite event-film sequence inside the original Qoax silhouette, then rests on the clean ink duck. Randomly choose three distinct images from all published event galleries on each play, excluding the previous play's images. The duck itself replays on hover, click, tap or keyboard activation, with the footer's slight hover tilt and a visible keyboard focus ring. No photo-credit caption, introductory identity label, separate Replay or Our events controls. Keep the opening to its introduction, main actions and duck; omit the extra activity links, YouTube streams link and What's next row. Photo credits remain on the event records. Keep the introductory type plain: no marker stripe behind a chosen word and no featured portrait. Animation never covers the page or delays its actions. Preserve keyboard focus, a static reduced-motion/no-JavaScript fallback, and a static mark if any frame is unavailable. Its paragraph stays on a plain surface. Verify the actual sequence and first event date/title at 1440x900, 1280x800, 390x844 and 320x740 rather than relying on a fixed height alone.

The hero's Contact us action opens a native modal dialog with labelled name, email and message fields. Valid submission prepares a prefilled email draft to contact@qo.ax; it does not send automatically. Enter and the visible submit button share this action. Include the call link +359889231578 with the invitation to call whenever convenient. Preserve form contents when closing and reopening, and return focus to the trigger.

The home closing invitation uses the same contact form, with visible email and telephone alternatives. Give it a distinct paper transition after the clients/partners marquee and one yellow primary action. Keep its headline styles scoped to the invitation so they cannot override the dialog heading. See `home-community.md` for the component boundaries and verification evidence.

On phones, keep the opening content-driven rather than stretching it with viewport-height formulas. Use concise copy and place a substantial duck beside the actions, with a glimpse of upcoming events below. Mobile homepage event previews show date, title, status and place; full descriptions remain on the records. Say simply software in the opening and closing invitation. The marquee has no resting playback icon; keyboard focus exposes its text control, touch pauses/resumes and reduced motion disables autoplay.

Contact drafts provide a selectable, copyable fallback after the email-app handoff is attempted. Never infer that a draft opened or a message was sent. Preserve manual copying when clipboard access is denied and clear copy confirmation after edits. Form boundaries contrast at least 3:1 against adjacent surfaces, with ink focus outlines and independently measured text contrast.

While a native modal is open, lock document scrolling and contain scrolling within the dialog. Preserve the page's scroll position and width when closing through Escape or the close button. The form must remain scrollable on short screens.

Render the home duck and yellow offset from the canonical brand SVG inside one inline SVG canvas. Clip the photo reel within that SVG. Keep CSS-masked background rectangles out of the rotating hover surface; they produced stray black/yellow edges in the reported browser. The hover pixel regression checks the empty strip below the silhouette while also checking that the mark and yellow offset are still painted.

Inset the photo mask by two CSS pixels, converting to SVG units as the duck resizes, so the moving frames stay inside the solid silhouette instead of tinting its antialiased edge. Check the active photo phase as well as the settled mark on desktop and phone layouts at both 1x and 2x density; a clean settled frame does not verify playback clipping.

About remains a public, factual document. Use a single readable serif column, clear headings, a contents list, prose registration details and an unboxed chronological timeline. Keep all twelve registered objectives, legal identifiers, status, address, registry/source links, reports and structured metadata. Section anchors use the global header scroll padding without adding a second offset. Avoid cards, key/value tables and dashboard styling on this page.

Keep the measured sticky footer reveal and normal mobile footer flow. Preserve accessible focus, reduced-motion handling, original factual content, stream consent behavior and saved user changes. Lists use literal hyphens; no decorative middle dots.

Visual review scores are subjective signals. Resting screenshots do not prove keyboard, zoom, screen-reader, motion or full accessibility conformance. Local-only work does not authorise publishing or sending messages.
