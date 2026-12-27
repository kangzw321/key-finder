"use client";

import { FormEvent, useState } from "react";

type ContactStrings = Record<string, string>;

export default function ContactForm({ strings }: { strings: ContactStrings }) {
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setPending(true); setStatus(""); setError("");
    try {
      const response = await fetch("/api/_site/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
      const result = await response.json();
      if (!response.ok || !result.ok || result.stored !== true) {
        setError(result.message || strings.contactError);
        if (result.field) form.querySelector<HTMLElement>(`[name="${result.field}"]`)?.focus();
        return;
      }
      setStatus(result.message || strings.contactSuccess);
      form.reset();
    } catch {
      setError(strings.contactNetworkError);
    } finally { setPending(false); }
  }

  return <form className="kf-contact-form" data-shipsite-contact onSubmit={submit}>
    <div className="kf-form-row">
      <label>{strings.contactName}<input name="name" type="text" autoComplete="name" maxLength={120} /></label>
      <label>{strings.contactEmail}<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
    </div>
    <label>{strings.contactTopic}<select name="topic" defaultValue="support">
      <option value="support">{strings.contactTopicSupport}</option>
      <option value="feedback">{strings.contactTopicFeedback}</option>
      <option value="billing">{strings.contactTopicBilling}</option>
      <option value="privacy">{strings.contactTopicPrivacy}</option>
      <option value="refund">{strings.contactTopicRefund}</option>
      <option value="other">{strings.contactTopicOther}</option>
    </select></label>
    <label>{strings.contactMessage}<textarea name="message" required minLength={10} maxLength={12000} rows={6} placeholder={strings.contactMessageHint} /></label>
    <label className="kf-honeypot" aria-hidden="true">Website<input name="website" type="text" tabIndex={-1} autoComplete="off" /></label>
    <button className="kf-primary kf-contact-submit" type="submit" aria-busy={pending} disabled={pending}>{pending ? strings.contactSending : strings.contactSend}</button>
    <p data-shipsite-status role="status" aria-live="polite" className={error ? "kf-form-status kf-form-error" : "kf-form-status"}>{error || status}</p>
  </form>;
}
