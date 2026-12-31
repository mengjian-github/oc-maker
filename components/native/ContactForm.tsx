"use client";

import { useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";

export function ContactForm({ t }: { t: UiStrings }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error" | "missing">("idle");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || !message.trim()) {
      setState("missing");
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          path: typeof window !== "undefined" ? window.location.pathname : "/contact/",
        }),
      });
      if (!res.ok) throw new Error("contact_failed");
      setState("sent");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setState("error");
    }
  }

  const statusText =
    state === "sent" ? t.contactSent : state === "error" ? t.contactError : state === "missing" ? t.contactMissing : "";

  return (
    <form className="oc-form" data-shipsite-contact onSubmit={onSubmit} noValidate>
      <div className="oc-field">
        <label htmlFor="contact-name">{t.contactName}</label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className="oc-field">
        <label htmlFor="contact-email">{t.contactEmail}</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder={t.contactEmailPlaceholder}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="oc-field">
        <label htmlFor="contact-message">{t.contactMessage}</label>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          required
          placeholder={t.contactMessagePlaceholder}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>
      <button type="submit" className="oc-btn oc-btn-primary" aria-busy={state === "sending"}>
        {state === "sending" ? t.contactSending : t.contactSend}
      </button>
      <p className="oc-form-status" data-shipsite-status role="status" aria-live="polite">
        {statusText}
      </p>
    </form>
  );
}
