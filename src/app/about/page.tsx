import React from "react";
import { BookOpen, Code2, Globe2, GraduationCap } from "lucide-react";
import {
  getAdminPreviewState,
  getPortfolioSnapshot,
} from "@/lib/data/repository";
import { AboutStudyDeskClient } from "@/components/about/AboutStudyDeskClient";

export const metadata = {
  title: "About",
  description:
    "Academic profile, Just-in-Time teaching philosophy, technical stack, and PhD trajectory of Akash Chaurasia.",
};

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const { previewHidden } = await getAdminPreviewState();
  const snapshot = await getPortfolioSnapshot({ includeHidden: previewHidden });

  const stackGroups = [
    {
      title: "ML & Deep Learning",
      items: ["PyTorch", "TensorFlow", "NumPy", "Google Colab"],
    },
    {
      title: "Scientometrics & Data",
      items: [
        "Scopus",
        "VOSviewer",
        "CiteSpace",
        "Biblioshiny",
        "Cytoscape Web",
        "Flourish",
        "Excel (Power Query, PivotTables)",
      ],
    },
    {
      title: "Publishing & Engineering",
      items: ["LaTeX / Overleaf", "Git / GitHub", "Draw.io XML Diagrams"],
    },
  ];

  const hotspots = [
    {
      id: "books",
      label: "Books",
      subtitle: "Research Focus & PhD Direction",
      icon: "books" as const,
      summary:
        "Bridging B.Tech IT foundations with M.Tech CSE research at NIT Delhi (9.15 CGPA) toward July 2027 full-time PhD supervision in Intelligent Transportation Systems, Privacy-Preserving Federated Learning, LLMs/VLMs, and Small-Object Computer Vision.",
    },
    {
      id: "monitor",
      label: "Monitor",
      subtitle: "Code, ML/DL Stack & Open-Source Tools",
      icon: "monitor" as const,
      summary:
        "Hands-on experimentation in PyTorch, TensorFlow, NumPy, YOLOv8-EMA-P2 architectures, MLOps dataset workflows, and reproducible scientometric disambiguation pipelines.",
    },
    {
      id: "chalkboard",
      label: "Chalkboard",
      subtitle: "Just-in-Time Teaching Philosophy",
      icon: "chalkboard" as const,
      summary:
        "Just-in-Time pedagogy: introducing formal mathematical derivations (gradients, Jacobian scaling, attention normalization) at the exact moment an algorithm requires them—applied in 3-hour Deep Learning lab sessions and Edge Computing curriculum design.",
    },
    {
      id: "globe",
      label: "Globe",
      subtitle: "ITS & Remote-Sensing Land Suitability",
      icon: "globe" as const,
      summary:
        "Connecting macro-level bibliometric science mapping (1,199 Scopus ITS studies) with physical sustainability challenges including EV battery thermal management and ecology-aware built-up land suitability.",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <header className="max-w-3xl space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">
          The Study Desk
        </p>
        <h1 className="font-editorial text-4xl font-semibold text-ink">
          About {snapshot.profile.name}
        </h1>
        <p className="text-base leading-relaxed text-ink-muted">
          M.Tech Computer Science &amp; Engineering researcher at NIT Delhi,
          preparing for full-time PhD admission in July 2027.
        </p>
      </header>

      {/* Interactive 3D Study Desk + Accessible Hotspot Cards */}
      <section className="mt-10">
        <AboutStudyDeskClient hotspots={hotspots} />
      </section>

      {/* Concise Narrative Bio */}
      <section className="mt-12 grid gap-6 lg:grid-cols-12">
        <div className="academic-card space-y-4 p-6 lg:col-span-7">
          <h2 className="font-editorial text-2xl font-semibold text-ink">
            Academic Trajectory &amp; Philosophy
          </h2>
          <p className="text-sm leading-relaxed text-ink-muted">
            After earning a B.Tech in Information Technology (8.75 GPA, 2025) and
            qualifying GATE 2025 CS (Score 605, AIR 3050), I joined the M.Tech
            CSE program at the National Institute of Technology (NIT) Delhi,
            maintaining a 9.15 CGPA across three semesters.
          </p>
          <p className="text-sm leading-relaxed text-ink-muted">
            My research explores how intelligent systems can remain both
            mathematically grounded and practically deployable—spanning
            trust-aware Federated Learning, Intelligent Transportation Systems,
            agentic LLMs/VLMs, high-resolution small-object surveillance
            detection, and large-corpus scientometrics.
          </p>
          <p className="text-sm leading-relaxed text-ink-muted">
            In parallel with research, I serve as a Teaching Assistant for Deep
            Learning labs, mentor summer research interns, and author{" "}
            <strong className="text-ink">Ekta</strong>, an AI encyclopedia built
            around the <em>Theory → Mathematics → Code</em> progression.
          </p>
        </div>

        <div className="academic-card space-y-4 p-6 lg:col-span-5">
          <h2 className="font-editorial text-2xl font-semibold text-ink">
            At a Glance
          </h2>
          <ul className="space-y-3 text-sm text-ink-muted">
            <li className="flex items-start gap-2.5">
              <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>
                <strong className="text-ink">Current:</strong> M.Tech CSE, NIT
                Delhi (Expected May/June 2027)
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>
                <strong className="text-ink">Next Goal:</strong> Full-Time PhD
                Admission (July 2027)
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Code2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>
                <strong className="text-ink">Pedagogy:</strong> Just-in-Time
                mathematical &amp; coding instruction
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Globe2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>
                <strong className="text-ink">Location:</strong>{" "}
                {snapshot.profile.location}
              </span>
            </li>
          </ul>
        </div>
      </section>

      {/* Technical Stack Matrix */}
      <section className="mt-12">
        <h2 className="mb-5 font-editorial text-2xl font-semibold text-ink">
          Technical Stack Matrix
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          {stackGroups.map((group) => (
            <div key={group.title} className="academic-card p-6">
              <h3 className="font-editorial text-lg font-semibold text-ink">
                {group.title}
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-lg border border-border bg-surface-elevated px-2.5 py-1 font-mono text-xs text-ink"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
