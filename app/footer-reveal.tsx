"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Keeps the footer sticky behind the opaque main content, which scrolls away
 * to reveal it. The footer's natural height is measured, and the
 * reveal is only switched on when that height fits comfortably inside the
 * viewport. Without JavaScript the footer stays in normal flow.
 */
export function FooterReveal({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapper = ref.current;
    const footer = wrapper?.firstElementChild as HTMLElement | null;
    const main = wrapper?.previousElementSibling as HTMLElement | null;
    if (!wrapper || !footer || main?.tagName !== "MAIN") return;

    const update = () => {
      // Sticky positioning preserves the natural size, so measuring never
      // requires switching layout modes during a ResizeObserver callback.
      const height = Math.ceil(footer.scrollHeight);
      const fits = window.innerWidth >= 761 && height <= window.innerHeight * 0.8;
      wrapper.toggleAttribute("data-reveal", fits);
      main.toggleAttribute("data-footer-cover", fits);
    };

    const revealFocusedLink = () => {
      if (wrapper.hasAttribute("data-reveal") && main.getBoundingClientRect().bottom > wrapper.getBoundingClientRect().top) {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
      }
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(footer);
    window.addEventListener("resize", update);
    wrapper.addEventListener("focusin", revealFocusedLink);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
      wrapper.removeEventListener("focusin", revealFocusedLink);
      main.removeAttribute("data-footer-cover");
    };
  }, []);

  return <div className={className} ref={ref}>{children}</div>;
}
