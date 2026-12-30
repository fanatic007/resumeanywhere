# resumeanywhere — CLAUDE.md

JSON-driven resume web app. All content lives in `src/data/resume.json`. Rendered via Webpack + template-based DOM manipulation. Deployed to https://fanatic007.github.io via GitHub Actions.

**Stack:** Vanilla JS, Webpack 5, CSS3, no framework, no test runner.

---

## Purpose & Philosophy

This project has two distinct modes:

**Web version** (`main` branch, always deployed): FE developer showcase. Demonstrates semantic HTML/CSS craft, responsive layout, and a clean print-to-web parity story. The live site is a portfolio piece — proof of frontend engineering taste.

**PDF is the real job-application deliverable.** The web render is a faithful responsive mirror of the print output. Export via Chrome → Print → No margins → Save as PDF. All content decisions (length, density, word choice) are optimized for the single-page PDF first.

**Tailored branches** (`resume-<company>`): Per-JD curation only. Consumed as PDF for actual applications. Never merged to `main` — `main` stays as the generic, evergreen base.

---

## Commands

```bash
npm start        # dev server at http://localhost:1234 with HMR
npm run build    # production build → dist/
```

No `npm test`. Webpack watches `src/data/**/*` — saving `resume.json` triggers live reload automatically.

---

## Architecture

| File | Role |
|------|------|
| `src/data/resume.json` | All resume content — the only file to edit for content changes |
| `index.html` | `<script type="text/template">` blocks define the HTML templates |
| `src/modules/renderer/index.js` | Clones templates, interpolates `{{variable}}` placeholders, writes DOM |
| `src/modules/export/index.js` | TXT / CSV / PDF (print) export from the same JSON |
| `src/lib/utils.js` | `parseInline()` converts `**bold**`, `*italic*`, `` `code` ``, `[text](url)` in bullets to HTML |

Template IDs in `index.html` must match what `renderer/index.js` looks up — do not rename them.

**`/verify-print` skill** (`.claude/skills/verify-print.md`) — uses Playwright MCP to screenshot screen and print-emulation layouts, detect overflow, and generate the PDF. Playwright MCP is enabled in `settings.local.json`.

---

## Resume JSON Schema

```
src/data/resume.json
├── meta
│   ├── name, title, location
│   ├── contact: { phone, email }
│   ├── links: { github, linkedin, homepage }
│   └── headerLinks[]: { href, icon (images/*.svg), text }
│
├── summary          — string, inline markdown supported
│
├── skills
│   ├── technical[]: { label: string, value: string }   ← max 4 rows
│   └── practices[]: { label: string, value: string }   ← max 4 rows
│
├── workExperience[]: {
│     id, company, url,
│     start: "YYYY-MM",
│     end: "YYYY-MM" | "present",
│     role,
│     bullets: string[]    ← inline markdown, 2–4 lines each
│   }
│
├── certifications[]:  string[]
├── projects[]:        { name, desc, link }
├── education[]:       { degree, inst, start, end, details: string[] }
│
└── sections[]:  controls render order and type
      { id, title, type, content }
      valid types: paragraph | list | skills | work | certsProjects | education
```

---

## PDF Print Design Rules

**These are hard editorial rules. Apply them whenever editing any bullet, summary, or section text.**

Chrome print settings assumed: no margins, A4/Letter, 100% scale. The orange header and skill gradients must stay in the PDF (forced by `print-color-adjust` in `index.css`); generate PDFs with `printBackground: true`.

**PDF output path:** `/Users/sarangtayde/Desktop/Interview/resume/Resume _ Sarang.pdf`
Run `/verify-print` to automate Playwright screenshot verification and PDF generation to this path.

### 1. Page overflow
All content must fit on one page. If an edit risks overflow, shorten elsewhere first. After any content change, verify with Playwright print-emulation screenshot.

### 2. Orphan prevention (last line of each bullet/paragraph)
| Last line fill | Action |
|---------------|--------|
| ≤ 2 words | Shorten the text — eliminate the orphan entirely |
| ~40–60% of width | Reword: either fill it to ≥70%, or cut back to the previous line |
| ≥ 70% full | Acceptable — leave it |

### 3. Full-width principle
Bullets should use available width efficiently. Let prose run close to full width; don't break artificially short sentences. Prioritize information density over white space within a bullet.

### 3a. Recency-weighted point budget
Detail decreases with role age — recent roles carry the story, old roles stay brief. Match the deployed reference (https://fanatic007.github.io) structure:

| Role | Bullets |
|------|---------|
| Momentive (current) | 5 |
| iDigiCloud | 2 |
| Globant | 2 |
| Barclays | 1 (dense, multi-point) |
| Symantec / Rismetric (internships) | 1 each |

Barclays and Globant are old; do not expand them. Internships are a single one-line point. When tailoring for a JD, re-weight *within* this budget — don't grow the old roles.

### 3b. Web layout parity (don't change)
On the web the resume renders as the single A4 page itself, centered: `body { max-width: 21cm; min-width: 7cm; max-height: 29.7cm; margin: 0 auto; }` in `index.css`. The full page must be visible at A4 width on screen — this is the print-to-web parity story. **These width/centering values are intentional and load-bearing; do not change them** when fixing overflow. Fix overflow by editing content in `resume.json`, not the layout.

### 4. Verify after every content edit
```
Playwright: navigate to http://localhost:1234
→ screenshot (screen layout)
→ emulate print media, screenshot again
→ confirm: single page, no orphans, no overflow
```

---

## Private Context

@.claude/context.md

This file (gitignored) contains raw work history notes and sample JDs. **Read it before rewriting bullets or tailoring for a specific role.** Every claim in the resume must trace to a fact in that file.

---

## JD Tailoring Workflow

1. `git checkout -b resume-<company>` — always work on a branch, never directly on `main`
2. Read the target JD — paste it in chat or fetch via `mcp__claude_ai_Indeed__get_job_details`
3. Identify which bullets to reframe and what keywords to surface
4. Edit `src/data/resume.json`:
   - Rewrite `bullets[]` using facts from `.claude/context.md` — no fabrication
   - Apply PDF Print Design Rules to every edited bullet before committing
   - Update `meta.title` to match the target role title
   - Update `summary` to open with a JD-aligned value proposition
   - Optionally reorder `sections[]` or reorder `skills` rows by relevance
5. Run `/verify-print` — starts dev server if needed, takes screen + print screenshots, generates PDF to `/Users/sarangtayde/Desktop/Interview/resume/Resume _ Sarang.pdf`. Confirm: single page, no overflow, no orphan words.
6. Commit on the feature branch — **do not merge tailored branches to `main`**

**Rules:**
- The `id` field on each `workExperience` entry must not be changed
- `skills.technical[]` and `skills.practices[]` each render as max 4 rows — keep it at 4
- Bullets use inline markdown: `**bold**` for the most important keyword per bullet

---

## Connectors & Job Search

Connected tools (claude.ai connectors — available in all sessions):

| Connector | Key tools |
|-----------|-----------|
| Indeed | `search_jobs`, `get_job_details`, `get_company_data`, `get_resume` |
| Gmail | `search_threads`, `create_draft`, `label_message`, `get_thread` |
| Google Calendar | `list_events`, `create_event`, `suggest_time` |
| Playwright MCP | Browser automation, screenshots, print-emulation, network/console inspection |

### JD sourcing workflow
```
1. mcp__claude_ai_Indeed__search_jobs       — discover openings
2. mcp__claude_ai_Indeed__get_job_details   — fetch full JD text
3. Compare JD to .claude/context.md         — identify gaps and keywords to surface
4. git checkout -b resume-<company>         — tailor resume.json
5. mcp__claude_ai_Gmail__create_draft       — draft application email
6. mcp__claude_ai_Google_Calendar__create_event — log date + set follow-up reminder
```

### Application tracking
```
mcp__claude_ai_Gmail__search_threads   — check for responses by company name
mcp__claude_ai_Google_Calendar__list_events — view open applications + follow-up dates
```

### Company research (pre-interview)
```
mcp__claude_ai_Indeed__get_company_data — size, reviews, culture signals
Playwright → navigate engineering blog, product pages, tech stack mentions
```

---

## Deployment

Live site: https://fanatic007.github.io
Repo: https://github.com/fanatic007/resumeanywhere
Deploy target: `fanatic007/fanatic007.github.io` (external repo, `main` branch)

The GitHub Actions workflow (`.github/workflows/deploy.yml`) runs `npm ci && npm run build` and pushes `dist/` to the external repo using the `DEPLOY_TOKEN` secret.

```bash
gh workflow run deploy.yml   # trigger deploy from current main
gh run watch                  # stream live logs (~60s to complete)
# verify: https://fanatic007.github.io
```

**Rules:**
- Only deploy from `main`. Tailored `resume-*` branches are never deployed.
- Never commit `dist/` — the workflow rebuilds it fresh each time.
- Do not log or expose `DEPLOY_TOKEN`.

---

## Branching

| Pattern | Purpose |
|---------|---------|
| `main` | Live resume at fanatic007.github.io — base version only |
| `resume-<company>` | JD-tailored versions, PDF output, never merged |
| `cover-letter-<company>` | Cover letter variants |
