# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: recruiters and hiring managers evaluating César Darío Aguilar for AI Engineering
roles. They arrive to judge credibility and depth quickly — skimming the portfolio, GitHub
activity, and CV before or during a hiring process.

Secondary (not yet active): freelance/consulting clients, once the `/services` section
launches (see Roadmap in PROJECT.md). Do not design for this audience as a current priority.

## Product Purpose

Personal brand and portfolio site for César Darío Aguilar. Showcases projects, a technical
blog (planned HTB/Blue Team writeups), certifications, CV, and contact. Success means a
recruiter or hiring manager judges the work credible and takes a next step (contact,
interview, follow).

## Positioning

AI Engineer for secure, evidence-driven systems. César builds and ships AI agents and
applications that are observable, policy-controlled, and verifiably correct, not just
prompted and hoped for. Security and verification are the differentiator, not a separate
track: the control layer that decides whether an agent's work is actually correct (policy
engines, deterministic quality gates, threat modeling). That discipline comes from 11+ years
operating safety-critical systems in regulated nuclear medicine. This is the claim a generic
"AI engineer" portfolio could not truthfully make.

## Operating Context

- GitHub (`cd-aguilar`) as the source of truth for real projects; portfolio entries link out
  to repos rather than embedding demos.
- Project and blog content lives in Markdown via Astro content collections
  (`src/content/projects`, `src/content/blog`).
- LinkedIn is a linked professional identity.
- HTB/Blue Team lab writeups are a planned content stream (not yet published).
- Contact happens through the `/contact` form, live since 2026-08-01 (see Capabilities and
  Constraints).

## Capabilities and Constraints

- Astro 7 + Tailwind 4, static except one on-demand endpoint (`/api/contact`) on Cloudflare
  Workers; submissions stored in Cloudflare D1; Node >= 22.
- CI runs `npm install && npm run build` on every push/PR; must not break the pipeline.
- **Contact form (ADR-0003, storage in ADR-0008):** `/contact` posts to `/api/contact`, which
  stores every submission in Cloudflare D1 (pending deploy). Still pending: the daily digest that forwards all
  submitted fields to César (phase 2: Resend + a Cloudflare Workers Cron Trigger). Until then,
  submissions are stored but not delivered.
- Final bio copy and a personal photo/logo do not exist yet — treat as open, not as
  placeholders to design around permanently.

## Brand Commitments

- Name: César Darío Aguilar. Domain: aigis-cloud.com. GitHub: `cd-aguilar`. LinkedIn linked.
- Site content is already in English (routes, nav, copy). The "AI Lab" and "Blue Team Lab"
  pages were retired (not renamed) on 2026-08-12: generic content with no real writeups.

## Evidence on Hand

Five real project repos are loaded into the portfolio (`src/content/projects`):
`agent-orchestrator-soc`, `aigis-control-plane`, `aigis-detect`, `local-rag-second-brain`,
`rag-api-cloud`. `blue-team-detection-lab` is not published because its repo is empty. The CV
exists (`public/resume.pdf`). Still missing: final bio copy and a personal photo/logo. Future
work must not fabricate a CV, testimonials, client case studies, or metrics that don't exist.

## Product Principles

- Security and verification are the credibility signal: every AI system shown should make
  its controls and evidence visible. Don't dilute this into two generic, unrelated tracks.
- Every project shown must be real and traceable to a GitHub repo; no fabricated evidence.
- Stay static and dependency-light; only add server-side pieces (like the contact form) when a
  capability genuinely requires it, and say so explicitly when it happens.
- Content should read as credible to a technical recruiter, not as marketing copy.
