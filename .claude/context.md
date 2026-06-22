# Private Context (not committed — gitignored)

Refer to this file when updating resume bullets or tailoring for job descriptions. All facts here are the ground truth — do not fabricate claims; only surface and reframe what is documented below.

---

## Work History Notes

### Momentive Softwares (2024-09 – present)
- Led Cloudflare Turnstile integration (vs Google reCAPTCHA) to combat card fraud bots; delivered across 4 payment forms in 1 week; adapted Selenium tests; received company excellence award
- Card payments: MasterCard/VISA/AMEX via CloverGo; payment types: AUTH (card on file), VOID, SALE; backend: Card Connect (Fiserv) via Jersey Java
- CloverGo: added wireless EMV/NFC support to existing Magtek wired device; analyzed beta CloverGo SDK; discovered necessary frontend + API handler flow changes; implemented JS-to-Native bridging for real-time hardware events (card tap, insertion detection); dev tested with QA in New York using a physical device
- Delivered major UI rebranding: planned, implemented, documented style centralization (theme.properties, theme.java, theme.css, email + Selenium integration); removed hardcoded styles; produced company-wide UX guidelines; feature-flagged rollout
- Frontend migration PoC: Jersey2 JSP → Next.js; incremental Strangler Fig pattern; documented tech debt via SonarQube; revised architecture; wrote business case on Confluence; approved and started
- Agile: 2-week sprints; US/India distributed team; 5 BE + 3 fullstack devs; only specialist frontend lead; deputy to tech lead; ran ceremonies (grooming, planning, retro, standups) and Jira board daily; mentored 3 fullstack developers
- Works across 3 products: Events (JSP/jQuery), DonorCRM (Angular 17), Fundraise (Vue.js); Angular exposure is real but not deep feature delivery — practical codebase familiarity
- AI workflow: Uses Claude Code (claude-sonnet-4-6) daily via plan mode; GitHub Copilot discontinued. Workflow: read JIRA/Figma ticket via MCP connector → plan mode to align approach → Sonnet for implementation → manual testing → Playwright/Chrome MCP for debugging when needed → `gh` for commit + PR description
- Completed FrontendMasters "Claude Code" course (certificate at ~/Downloads/claude-code.pdf); shows understanding of tool internals beyond basic usage

### iDigiCloud Technologies (2023-05 – 2024-09)
- Core banking product suite for retail banker's workbench (React SPA); target: local sahkari banks; bootstrapped startup, NOT yet in production at time of leaving
- Access Control: KeycloakJS auth + custom RBAC hooks; lazy-loaded menus for currency/product configuration; schema-driven components/forms
- Term Deposit (TD) feature: GraphQL API contracts; custom form components beyond schema-driven approach; interest calculation, maturity dates, deposit validation
- 4 modules delivered total; stack: react-query, react-hook-form, Chakra-UI
- NextJS 14 customer-facing app: established folder structure, shared components, server actions, Gluestack UI
- Mentored juniors: component design, TypeScript, SonarQube, PR reviews; handled task assignment; primary liaison between frontend, backend API team, and product team
- Agile: less formal than Momentive

### Globant India (EY client) (2021-04 – 2023-05)
- Enhanced and fixed Razor Pages MVC project (jQuery + Bootstrap); CSS debugging; cross-browser compatibility fixes
- Led 4-sprint mobile responsiveness initiative: mobile-first design overhaul, navigational improvements (Safari focus mode, touch interactions); coordinated white-labelling for multi-client branding
- Initiated React migration: built project skeleton with react-router-v6, MUI, TypeScript, i18next, Redux

### Barclays Global Service Centre (2017-08 – 2021-04)
- TradeOCR: two Angular 6/8 web apps for trade operations document processing (invoices, bills of lading, letters of credit)
- Workflow connected to Blue Prism RPA bots; manual verification step before bot automation
- TesseractJS for client-side OCR + intelligent text selection; reduced PDF reading/data-entry time ~30%
- Angular Forms with custom validators for financial data accuracy; Angular Router for complex navigation; SCSS for modular styling
- Landing page: real-time case status, pending reviews, processing metrics
- MySQL: aware of schema design; supported setup; stored case status + user submissions + audit trails
- NodeJS/Express mock server saved ~40% testing time
- Less formal Agile; cross-team collaboration with operations, QA, Blue Prism automation team

### Symantec Corporation (2017-01 – 2017-06)
- Unit tested legacy Java codebase (Mockito, EasyMock, PowerMock); increased coverage from 11% to 52%

### Rismetric LLP (2015-06 – 2015-07)
- SEO basics; improved a blog from page 5 to page 1; drove sales via email campaigns

---

## Personal Notes
- AWS certification in progress (as of 2025)
- Claude Code (plan mode + MCP connectors) is now the primary dev workflow; Copilot discontinued
- FrontendMasters Claude Code course completed June 2026 (certificate at ~/Downloads/claude-code.pdf)

## Job Search Strategy (updated June 2026)
- Pivot: targeting Senior or Lead Frontend Engineer with BE awareness — NOT Full Stack or Staff/Principal
- Angular roles are now in scope alongside React roles
- Dropped the "distributed systems migration" narrative — lacked substance for STAR storytelling and wasn't relevant to every JD
- 6 months of interviews (Jan–Jun 2026) without success; resuming applications with refreshed positioning
- AI fluency (Claude Code) is a differentiator to surface in resume and interviews

---

## Sample JDs for Tailoring

### OpenTable – Staff Engineer
- Hands-on React, Redux, TypeScript, JavaScript
- Architectural vision and ownership for scalable UI
- Quality champion: React Testing Library, Jest, Cypress
- Technical mentorship, code reviews, pair programming
- 7+ years, expert proficiency in modern frontend
- Strategic execution, cross-functional projects
- Communication with PMs, designers, stakeholders
- Ownership mindset, AI tools for efficiency

### BNY – VP Frontend Engineer
- 6–15 years experience
- Java 8+, Spring Framework, Spring Boot
- REST APIs, messaging (IBM MQ)
- SQL, relational databases
- CI/CD, Git, DevOps
- Monitoring tools: AppDynamics, Splunk
- Scrum, fast-paced environment
- Cloud technologies preferred

### Mastercard – Principal Engineer
- Diverse tech: Java, Cloud, WebServices, Angular, React, GraphQL, Redis
- Global, cross-functional teams
- High-performance, scalable platforms
- Software design patterns, architecture
- SAFe/Agile, complex project delivery
- CI/CD: Jenkins, Sonar, Fortify, Git
- PoC, hands-on coding
- Leadership, strategic thinking, problem-solving
