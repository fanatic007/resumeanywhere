# verify-print

Verify the resume against the PDF Print Design Rules (see `CLAUDE.md`) and generate the PDF.
This skill **measures** overflow and orphan lines programmatically and reports concrete rewording
feedback — it does not rely on eyeballing a screenshot.

## Steps

1. **Start dev server** — run `lsof -ti:1234`. If nothing is listening, run `npm start &` and wait
   ~6s until `lsof -ti:1234` returns a PID. Optionally open Chrome for the user:
   `open -a "Google Chrome" "http://localhost:1234"`.

   > **Playwright MCP note:** the Playwright tools used below load only if the MCP server was enabled
   > at session start (`enabledMcpjsonServers: ["playwright"]` in `settings.local.json`). If it was
   > just enabled, start a fresh Claude Code session before running this skill.

2. **Navigate** — `mcp__playwright__browser_navigate` to `http://localhost:1234`.

3. **Verify + generate PDF (one snippet)** — run the snippet below via
   `mcp__playwright__browser_run_code_unsafe`. It does everything in one pass so the measured state and
   the generated PDF are identical.

   Three correctness rules baked in, learned the hard way — do **not** drop them:
   - **Replicate the app's `beforeprint`.** On real print the app (`src/modules/export/index.js`) opens
     every `<details>` and sets `body` font to **10pt**. Playwright's `emulateMedia` does **not** fire
     `beforeprint`, so you must apply both manually, otherwise you measure the 14px screen font and get
     bogus overflow. Inject a `@media print { body { font-size:10pt !important } }` style tag (survives
     any stray `afterprint`) and open all `<details>`.
   - **Page count comes from the real PDF, not `scrollHeight`.** In print emulation `scrollHeight`
     reports `pages × pageHeight` and wobbles ±15px across HMR reloads — unreliable. Generate the PDF
     and read `/Count N` from the buffer; that is the authoritative page count. Cross-check `<main>`'s
     bottom against ~1122px (A4 @96dpi). Watch for elements *below* `<main>` (e.g. an empty `<footer>`,
     `body` padding) — they can push a few px onto page 2 even when `<main>` fits.
   - **Orphans need a `Range` per line.** `el.getClientRects()` on a block returns ONE rect; use a
     `Range` over the element's text content and group rects into visual lines by `top`.

   ```js
   async (page) => {
     await page.addStyleTag({ content: '@media print { body { font-size: 10pt !important; } }' });
     await page.evaluate(() => document.querySelectorAll('details').forEach(d => d.setAttribute('open', true)));
     await page.emulateMedia({ media: 'print' });
     await page.setViewportSize({ width: 794, height: 1123 }); // A4 @96dpi
     await page.waitForTimeout(250);

     const m = await page.evaluate(() => {
       const A4_H = 1122;
       function lastLine(el) {
         const r = document.createRange(); r.selectNodeContents(el);
         const rects = Array.from(r.getClientRects()).filter(x => x.width > 1);
         if (!rects.length) return null;
         const lines = [];
         rects.forEach(x => { const l = lines.find(o => Math.abs(o.top - x.top) < 4);
           if (l) { l.left = Math.min(l.left, x.left); l.right = Math.max(l.right, x.right); }
           else lines.push({ top: x.top, left: x.left, right: x.right }); });
         const b = el.getBoundingClientRect(); const last = lines[lines.length - 1];
         return { lines: lines.length, fill: b.width ? Math.round(((last.right - last.left) / b.width) * 100) : 0 };
       }
       const els = Array.from(document.querySelectorAll('li, p'))
         .filter(el => !el.querySelector('li, p') && (el.textContent || '').trim().length > 25);
       const orphans = [];
       els.forEach(el => { const info = lastLine(el);
         if (!info || info.lines < 2 || info.fill >= 60) return;
         orphans.push({ fill: info.fill, severe: info.fill < 40,
           tail: (el.textContent || '').trim().split(/\s+/).slice(-6).join(' ') }); });
       return { mainBottom: Math.round(document.querySelector('main').getBoundingClientRect().bottom + window.scrollY),
                A4_H, orphans };
     });

     const buf = await page.pdf({
       path: '/Users/sarangtayde/Desktop/Interview/resume/Resume _ Sarang.pdf',
       format: 'A4', printBackground: false, margin: { top:'0', bottom:'0', left:'0', right:'0' } });
     m.pdfPageCount = Number((buf.toString('latin1').match(/\/Count\s+(\d+)/) || [])[1]);
     return JSON.stringify(m, null, 2);
   }
   ```

4. **Screenshot** — `browser_take_screenshot` (fullPage) and read it back to catch anything metrics
   miss (overlap, cut text, a near-empty page 2).

5. **Report** — map results to the `CLAUDE.md` PDF Print Design Rules:

   | Check | Pass | On fail |
   |-------|------|---------|
   | **Single page** | `pdfPageCount === 1` | Report `mainBottom - A4_H` px over. Cut the longest bullets, fold/drop the weakest, tighten the summary; if it's only a few px, look for non-content overflow (body/footer margins) first. Aim to land `mainBottom` ~20px under 1122 for safety — exact-boundary values flip page count under render variance. |
   | **Orphans** | no `severe` (fill < 40%) | For each orphan quote `tail` + `fill`. `severe` → cut the trailing words so the line disappears, **or** add words to fill the last line ≥70%. `fill 40–60%` is borderline-acceptable; fix if cheap. |

   List the specific bullets to fix keyed by `tail`, then re-run until `pdfPageCount === 1` and no
   severe orphans. Run the snippet 2–3× — `mainBottom` wobbles with HMR but `pdfPageCount` is stable.

## Notes

- PDF output path is fixed: `/Users/sarangtayde/Desktop/Interview/resume/Resume _ Sarang.pdf`
- Used during the JD tailoring workflow (step 5) after editing `resume.json`. Re-run after every
  content edit until it passes.
- Fix overflow by trimming content in `resume.json`, never by changing the layout/width in
  `index.css` (the A4 width and centering are load-bearing — see "Web layout parity" in `CLAUDE.md`).
- Respect the recency-weighted point budget in `CLAUDE.md` (Momentive 5, iDigiCloud 2, Globant 2,
  Barclays 1, internships 1) — get headroom by tightening recent bullets, not by growing old roles.
- Orphan thresholds mirror the table in `CLAUDE.md`.
- Playwright writes screenshots under `.playwright-mcp/` — gitignored.
