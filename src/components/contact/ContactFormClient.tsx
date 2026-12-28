"use client";

import React, { useState } from "react";
import { Check, Copy, Github, Mail, MapPin, Send } from "lucide-react";
import type { ProfileSettings } from "@/types/portfolio";

export function ContactFormClient({ profile }: { profile: ProfileSettings }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [purpose, setPurpose] = useState("PhD Supervision");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [feedback, setFeedback] = useState("");
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    if (!profile.public_email) return;
    try {
      await navigator.clipboard.writeText(profile.public_email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setFeedback("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, purpose, message, website }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error ?? "Unable to send message right now.");
        return;
      }
      setStatus("success");
      setFeedback(
        data.message ?? "Thank you — your message has been recorded."
      );
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setStatus("error");
      setFeedback("Network error while sending message.");
    }
  };

  const socialChips = [
    { label: "GitHub", url: profile.social_links.github },
    { label: "Google Scholar", url: profile.social_links.google_scholar },
    { label: "ORCID", url: profile.social_links.orcid },
    { label: "DBLP", url: profile.social_links.dblp },
    { label: "Semantic Scholar", url: profile.social_links.semantic_scholar },
    { label: "LinkedIn", url: profile.social_links.linkedin },
    { label: "X / Twitter", url: profile.social_links.x_twitter },
    { label: "Calendly", url: profile.social_links.calendly },
  ].filter((c) => Boolean(c.url));

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="academic-card space-y-5 p-6 lg:col-span-7"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contact-name"
              className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
            >
              Name
            </label>
            <input
              id="contact-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Prof. / Dr. / Recruiter Name"
              className="mt-1.5 w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
            >
              Email
            </label>
            <input
              id="contact-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@institution.edu"
              className="mt-1.5 w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-purpose"
            className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
          >
            Purpose
          </label>
          <select
            id="contact-purpose"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
          >
            <option value="PhD Supervision">PhD Supervision</option>
            <option value="Research Collaboration">Research Collaboration</option>
            <option value="Teaching">Teaching</option>
            <option value="General">General</option>
          </select>
        </div>

        {/* Honeypot anti-spam field */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="contact-website">Website</label>
          <input
            id="contact-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
          >
            Message
          </label>
          <textarea
            id="contact-message"
            required
            rows={5}
            minLength={10}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share details about your research lab, July 2027 PhD opening, or collaboration..."
            className="mt-1.5 w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
          />
        </div>

        {feedback && (
          <div
            className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
              status === "success"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                : "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300"
            }`}
          >
            {feedback}
          </div>
        )}

        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60 dark:text-slate-950"
        >
          <Send className="h-4 w-4" />
          <span>{status === "submitting" ? "Sending..." : "Send Message"}</span>
        </button>
      </form>

      <aside className="academic-card space-y-5 p-6 lg:col-span-5">
        <h2 className="font-editorial text-2xl font-semibold text-ink">
          Direct Academic Identity
        </h2>

        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-2.5 text-ink-muted">
            <MapPin className="h-4 w-4 text-accent" />
            <span>{profile.location}</span>
          </div>

          {profile.public_email && (
            <button
              type="button"
              onClick={handleCopyEmail}
              className="flex w-full items-center justify-between rounded-xl border border-border bg-surface-elevated px-3.5 py-2.5 text-xs font-medium text-ink hover:border-accent"
            >
              <span className="inline-flex items-center gap-2">
                <Mail className="h-4 w-4 text-accent" />
                {profile.public_email}
              </span>
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-ink-muted" />
              )}
            </button>
          )}
        </div>

        <div className="space-y-2 border-t border-border pt-4">
          <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
            Verified Profiles
          </p>
          <div className="flex flex-wrap gap-2">
            {socialChips.map((chip) => (
              <a
                key={chip.label}
                href={chip.url!}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink hover:border-accent"
              >
                {chip.label === "GitHub" && (
                  <Github className="h-3.5 w-3.5 text-accent" />
                )}
                <span>{chip.label}</span>
              </a>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
