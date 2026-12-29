"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Check,
  Copy,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  ExternalLink,
} from "lucide-react";
import type { ProfileSettings } from "@/types/portfolio";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

export function Footer({ profile }: { profile: ProfileSettings }) {
  const pathname = usePathname();
  const { viewMode, prefersReducedMotion } = usePortfolio();
  const [copied, setCopied] = useState(false);

  if (
    pathname?.startsWith("/admin") ||
    ((pathname === "/" || pathname === "/projects") &&
      viewMode === "3d" &&
      !prefersReducedMotion)
  ) {
    return null;
  }

  const copyEmail = async () => {
    if (!profile.public_email) return;
    try {
      await navigator.clipboard.writeText(profile.public_email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const socialItems = [
    {
      key: "github",
      label: "GitHub",
      url: profile.social_links.github,
      icon: Github,
    },
    {
      key: "google_scholar",
      label: "Google Scholar",
      url: profile.social_links.google_scholar,
      icon: GraduationCap,
    },
    {
      key: "orcid",
      label: "ORCID",
      url: profile.social_links.orcid,
      icon: ExternalLink,
    },
    {
      key: "dblp",
      label: "DBLP",
      url: profile.social_links.dblp,
      icon: ExternalLink,
    },
    {
      key: "semantic_scholar",
      label: "Semantic Scholar",
      url: profile.social_links.semantic_scholar,
      icon: ExternalLink,
    },
    {
      key: "linkedin",
      label: "LinkedIn",
      url: profile.social_links.linkedin,
      icon: Linkedin,
    },
    {
      key: "x_twitter",
      label: "X",
      url: profile.social_links.x_twitter,
      icon: ExternalLink,
    },
  ].filter((item) => Boolean(item.url));

  return (
    <footer className="no-print mt-20 border-t border-border bg-surface/60">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-2">
            {profile.feature_flags.showOpenBanner && (
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-accent">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Open to July 2027 PhD supervision &amp; research collaborations
              </div>
            )}
            <p className="text-sm text-ink-muted">
              {profile.name} · {profile.location}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {profile.public_email && (
              <button
                type="button"
                onClick={copyEmail}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span>Email copied</span>
                  </>
                ) : (
                  <>
                    <Mail className="h-3.5 w-3.5 text-accent" />
                    <span>{profile.public_email}</span>
                    <Copy className="h-3 w-3 text-ink-muted" />
                  </>
                )}
              </button>
            )}

            {socialItems.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.key}
                  href={item.url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent"
                >
                  <Icon className="h-3.5 w-3.5 text-accent" />
                  <span>{item.label}</span>
                </a>
              );
            })}

            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 dark:text-slate-950"
            >
              Contact
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-border pt-6 text-xs text-ink-muted sm:flex-row sm:items-center">
          <p>© 2026 {profile.name}. All rights reserved.</p>
          <p className="font-editorial italic">{profile.motto}</p>
        </div>
      </div>
    </footer>
  );
}
