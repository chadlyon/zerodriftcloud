"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

type FormState = "idle" | "sending" | "sent" | "error";

export default function ContactForm() {
  const [formState, setFormState] = useState<FormState>("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormState("sending");
    setFeedback("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: formData.get("name"),
      email: formData.get("email"),
      message: formData.get("message"),
      referral_code: formData.get("referral_code"),
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result: { error?: string } = await response.json();

      if (!response.ok) {
        setFormState("error");
        setFeedback(result.error ?? "Your message couldn’t be sent. Please email me directly.");
        return;
      }

      setFormState("sent");
      setFeedback("Thanks for reaching out. I’ll be in touch soon.");
      form.reset();
    } catch {
      setFormState("error");
      setFeedback("Your message couldn’t be sent. Please email me directly.");
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div className="form-heading">
        <span>LET&apos;S GET STARTED</span>
        <p>Share a little about your project.</p>
      </div>
      <label htmlFor="contact-name">Your name</label>
      <input
        id="contact-name"
        name="name"
        type="text"
        placeholder="Jane Smith"
        autoComplete="name"
        maxLength={100}
        required
      />

      <label htmlFor="contact-email">Work email</label>
      <input
        id="contact-email"
        name="email"
        type="email"
        placeholder="jane@company.com"
        autoComplete="email"
        maxLength={254}
        required
      />

      <label htmlFor="contact-message">What would you like to improve?</label>
      <textarea
        id="contact-message"
        name="message"
        rows={4}
        placeholder="A few details about your goals, systems, or current challenges..."
        maxLength={5000}
        required
      />

      {/* Spam trap: hidden from people, so only bots fill it in. */}
      <div className="form-trap" aria-hidden="true">
        <label htmlFor="contact-referral-code">Leave this field empty</label>
        <input
          id="contact-referral-code"
          name="referral_code"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          data-1p-ignore
          data-lpignore="true"
        />
      </div>

      <button className="button button-primary form-submit" type="submit" disabled={formState === "sending"}>
        {formState === "sending" ? "Sending…" : "Send your message"}
        {formState !== "sending" && <ArrowIcon />}
      </button>
      <p className={`form-feedback form-feedback-${formState}`} aria-live="polite">
        {feedback}
      </p>
      <p className="form-privacy">
        Your details are only used to respond to your inquiry and any work that
        follows. See the <Link href="/privacy">Privacy Policy</Link>.
      </p>
    </form>
  );
}

function ArrowIcon() {
  return (
    <svg aria-hidden="true" className="arrow-icon" viewBox="0 0 20 20" fill="none">
      <path
        d="M4.167 10h11.666m0 0-5-5m5 5-5 5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
