"use client";

import React from "react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Activity, AlertCircle } from "lucide-react";
import type { AnalyticsSummary } from "@/lib/analytics/adapter";

const COLORS = ["#1e4d6b", "#67b7dc", "#b45309", "#10b981"];

function EmptyChartState({ label }: { label: string }) {
  return (
    <div className="flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface-elevated/60 p-4 text-center">
      <Activity className="h-6 w-6 text-ink-muted" />
      <p className="mt-2 text-xs font-medium text-ink">{label}</p>
      <p className="mt-1 text-[11px] text-ink-muted">
        Awaiting live telemetry from Umami or PostHog
      </p>
    </div>
  );
}

export function AdminOverviewClient({
  analytics,
  counts,
}: {
  analytics: AnalyticsSummary;
  counts: {
    publications: number;
    projects: number;
    unreadMessages: number;
    liveSections: number;
  };
}) {
  return (
    <div className="space-y-6">
      <header>
        <p className="font-mono text-xs uppercase tracking-wider text-accent">
          Analytics &amp; Status
        </p>
        <h1 className="font-editorial text-3xl font-semibold text-ink">
          Observatory Overview
        </h1>
      </header>

      {/* Portfolio Content KPIs (Real DB Counts) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="academic-card p-4">
          <p className="font-mono text-xs text-ink-muted">Total Visits (30d)</p>
          <p className="mt-1 font-editorial text-2xl font-semibold text-ink">
            {analytics.totalVisits ?? "—"}
          </p>
        </div>
        <div className="academic-card p-4">
          <p className="font-mono text-xs text-ink-muted">Unique Visitors</p>
          <p className="mt-1 font-editorial text-2xl font-semibold text-ink">
            {analytics.uniqueVisitors ?? "—"}
          </p>
        </div>
        <div className="academic-card p-4">
          <p className="font-mono text-xs text-ink-muted">Bounce Rate</p>
          <p className="mt-1 font-editorial text-2xl font-semibold text-ink">
            {analytics.bounceRatePct !== null
              ? `${analytics.bounceRatePct}%`
              : "—"}
          </p>
        </div>
        <div className="academic-card p-4">
          <p className="font-mono text-xs text-ink-muted">
            Unread Inbox / Live Sections
          </p>
          <p className="mt-1 font-editorial text-2xl font-semibold text-ink">
            {counts.unreadMessages} / {counts.liveSections}
          </p>
        </div>
      </div>

      {/* Analytics Setup Banner when unconfigured */}
      {!analytics.configured && (
        <div className="academic-card flex items-start gap-3 border-amber-500/30 bg-amber-500/10 p-5">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div className="space-y-1 text-xs">
            <p className="font-semibold text-ink">
              Privacy-Friendly Analytics Not Configured
            </p>
            <p className="leading-relaxed text-ink-muted">
              {analytics.setupNote}
            </p>
          </div>
        </div>
      )}

      {/* Recharts Panels */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="academic-card p-5">
          <h2 className="mb-4 font-editorial text-lg font-semibold text-ink">
            Referrers (Resume PDF QR / GitHub / Direct)
          </h2>
          {analytics.referrers.length > 0 ? (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.referrers}>
                  <XAxis dataKey="source" fontSize={11} />
                  <YAxis fontSize={11} />
                  <Tooltip />
                  <Bar dataKey="visits" fill="#1e4d6b" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyChartState label="No Referrer Telemetry Yet" />
          )}
        </div>

        <div className="academic-card p-5">
          <h2 className="mb-4 font-editorial text-lg font-semibold text-ink">
            3D Experience vs. Quick Academic View Split
          </h2>
          {analytics.viewModeSplit.length > 0 ? (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.viewModeSplit}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={78}
                    label
                  >
                    {analytics.viewModeSplit.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyChartState label="No View Mode Telemetry Yet" />
          )}
        </div>

        <div className="academic-card p-5">
          <h2 className="mb-4 font-editorial text-lg font-semibold text-ink">
            Education Timeline Scroll Drop-Off Funnel
          </h2>
          {analytics.educationFunnel.length > 0 ? (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.educationFunnel}>
                  <XAxis dataKey="stop" fontSize={11} />
                  <YAxis fontSize={11} />
                  <Tooltip />
                  <Bar dataKey="visitors" fill="#67b7dc" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyChartState label="No Education Funnel Events Yet" />
          )}
        </div>

        <div className="academic-card p-5">
          <h2 className="mb-4 font-editorial text-lg font-semibold text-ink">
            Devices &amp; Geographic Breakdown
          </h2>
          {analytics.devices.length > 0 || analytics.countries.length > 0 ? (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.devices}>
                  <XAxis dataKey="device" fontSize={11} />
                  <YAxis fontSize={11} />
                  <Tooltip />
                  <Bar dataKey="visits" fill="#b45309" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyChartState label="No Device / Country Breakdown Yet" />
          )}
        </div>
      </div>
    </div>
  );
}
