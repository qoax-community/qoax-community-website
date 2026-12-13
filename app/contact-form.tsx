"use client";

import { useId, useRef, useState } from "react";
import { legalEntity } from "./legal-data";
import { ActionArrow } from "./action-icons";
import ed from "./editorial.module.css";
import styles from "./contact-form.module.css";

const phone = "+359889231578";

export function ContactForm({ className, label = "Contact us" }: { className?: string; label?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const draftLink = useRef<HTMLAnchorElement>(null);
  const id = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [prepared, setPrepared] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "select">("idle");
  const subject = `Website contact from ${name.trim()}`;
  const body = `Hello Qoax,\n\nI'm ${name.trim()}, reaching out through qo.ax. My email is ${email.trim()}.\n\n${message.trim()}\n\nPlease reply to ${email.trim()}.\n\n${name.trim()}`;
  const draft = `mailto:${legalEntity.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const plainDraft = `To: ${legalEntity.contactEmail}\nSubject: ${subject}\n\n${body}`;

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(plainDraft);
      setCopyState("copied");
    } catch {
      setCopyState("select");
    }
  }

  return (
    <>
      <button type="button" className={className} onClick={() => dialog.current?.showModal()}><span>{label}</span><ActionArrow /></button>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`}>
        <div className={styles.heading}>
          <h2 id={`${id}-title`}>Contact Qoax</h2>
          <button type="button" className={styles.close} aria-label="Close contact form" onClick={() => dialog.current?.close()}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </div>
        <p id={`${id}-description`} className={styles.description}>Tell us what you have in mind.</p>
        <form className={styles.form} onSubmit={(event) => { event.preventDefault(); setPrepared(true); setCopyState("idle"); draftLink.current?.click(); }}>
          <div className={styles.fields}>
            <label htmlFor={`${id}-name`}>Your name<input id={`${id}-name`} name="name" autoComplete="name" required maxLength={120} value={name} onChange={(event) => { setName(event.target.value); setCopyState("idle"); event.target.setCustomValidity(event.target.value && !event.target.value.trim() ? "Please enter your name." : ""); }} /></label>
            <label htmlFor={`${id}-email`}>Your email<input id={`${id}-email`} name="email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => { setEmail(event.target.value); setCopyState("idle"); }} /></label>
          </div>
          <label htmlFor={`${id}-message`}>How can we help?<textarea id={`${id}-message`} name="message" required rows={5} maxLength={5000} value={message} onChange={(event) => { setMessage(event.target.value); setCopyState("idle"); event.target.setCustomValidity(event.target.value && !event.target.value.trim() ? "Please write a message." : ""); }} /></label>
          <p className={styles.hint}>Opens a draft to {legalEntity.contactEmail} in your email app.</p>
          <button type="submit" className={`${ed.btn} ${styles.draft}`}>Open email draft <ActionArrow /></button>
          <a ref={draftLink} href={draft} hidden tabIndex={-1} aria-hidden="true" />
          {prepared && <div className={styles.fallback}>
            <p role="status">{copyState === "copied" ? `Message copied. Paste it into an email to ${legalEntity.contactEmail}.` : copyState === "select" ? "Select the draft below and copy it." : "If your email app didn’t open, copy the draft below."}</p>
            <label htmlFor={`${id}-draft`}>Email draft</label>
            <textarea id={`${id}-draft`} readOnly rows={5} value={plainDraft} />
            <button type="button" className={styles.copy} onClick={copyDraft}>Copy message</button>
          </div>}
        </form>
        <div className={styles.direct}>
          <div className={styles.call}><p>Prefer a call?</p><a href={`tel:${phone}`}>+359 889 231 578</a></div>
          <p className={styles.callHint}>Call whenever works for you.</p>
          <div className={styles.email}><span>Or email directly:</span><a href={`mailto:${legalEntity.contactEmail}`}>{legalEntity.contactEmail}</a></div>
        </div>
      </dialog>
    </>
  );
}
