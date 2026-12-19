# Project requirements

- Masters Workouts is for informal backup swimming workouts within a Masters group. Use buildless HTML, CSS and JavaScript, with no backend, accounts, analytics, advertising, external fonts, paid services or AI APIs.
- Workout generation remains independent in the user's ChatGPT Swimming project, including phone use. Never implement generation here or invent workouts.
- Make routine implementation decisions independently. Ask about material changes to functionality, cost, privacy or maintainability.
- The user approved initial GitHub Pages publication on December 18, 2026. As of December 19, 2026, default to implementing and verifying changes locally, including workout imports, and accumulate changes for the user's review. Publish only when the user explicitly asks to publish the reviewed changes. Execute needed commands yourself.
- Keep changes focused, preserve user work, and explain necessary user involvement plainly.

# Website behavior and presentation

- Use America/New_York for today, including DST. On the public site, block future dates through every interface and dated URL; future JSON records may still be publicly hosted. Allow future dates in the loopback-hosted local preview for developer review.
- Date-picker and previous/next changes load immediately and update the shareable URL. Keep copy, browser history, missing-workout and retry states. No Show workout, Back to today or separate permalink controls.
- Preserve the preferred rounded panel, muted blue header, centered date with chevrons/calendar, prominent distance and adjacent Copy button. Display total distance once above the workout; end the panel after the workout text. Use sans-serif type, automatic light/dark mode, mobile-first responsive layout and accessible controls. No tagline, footer, decoration or animation.
- Use four spaces per indentation level and blank lines between distinct training blocks. Keep related repetitions and instructions together. Wrap lines at their indentation; use compact line spacing and larger block gaps.
- Bold existing functional labels introducing indented content. Do not impose mandatory headings or sections. Keep copied output as the original plain-text data, including blank lines and indentation.

# Data and privacy

- Use exactly four fields in each `data/workouts.json` record: date, totalDistance, pool and text. All workouts are short course yards (25-yard pool).
- Published text contains only swimming instructions, functional set labels, intervals, equipment requirements, training cues and yardage. Exclude workout titles, quips, jokes, invented names, source identifiers, provenance, generation rationale and internal validation commentary.
- Generation should supply compliant formatting. Repository checks are a second check, not a generator or automatic content editor.
- Use `node scripts/workouts.mjs` for checking, appending, replacing dates or replacing the entire archive. Dry-run and review before --write. Reject duplicates, malformed records, bad indentation and suspected internal metadata. Report archive gaps.
- Never silently remove, rewrite or correct swimming content during import. Reject or flag questionable prose for review; apply only explicitly authorized content changes. Heuristics cannot reliably identify every joke or invented label, so manually review batches.
- Before publication audit all repository files, commit history and tool snapshot refs for private material. Keep credentials, local environment files and dependencies out of Git. Preserve search-indexing discouragement; it is not access control.

# Development and verification

- Keep README.md current with structure, testing, data, import modes, limitations and deployment instructions.
- Run `node --test tests/*.test.mjs`, `node scripts/workouts.mjs check`, and relevant syntax checks after data/logic changes.
- Verify affected browser behavior and mobile wrapping locally; verify actual clipboard paste when copying changes if tools permit. Report any verification limitation honestly.
- Leave a working local preview available for review. Local Git commits may accumulate between releases. Do not push to GitHub or deploy during local review. Do not claim deployment readiness without reporting missing workouts or other outstanding issues.

# Publishing

- Increment the visible website version by one minor release for each approved publication, including workout-data updates (v0.4 → v0.5 → v0.6, etc.). A batch of locally reviewed changes consumes one release number. Update the label and CSS/script URL version parameters in index.html and the version reference in README.md in the same commit. Local previews and documentation-only edits do not consume a release number.
- Deploy through GitHub Pages using the main-branch GitHub Actions workflow. Keep free GitHub hosting; no custom domain or paid services.
- Build with `node scripts/build-site.mjs`; only the explicit public-file allowlist goes into dist/. Never host the repository root or private source inputs.
- Maintain WORKOUT_EXPORT_PROMPT.md as the reusable export-format prompt for the independent Swimming project. Do not add generation logic.
- For future supplied batches: dry-run, inspect content/arithmetic, reject or report conflicts, apply an authorized append/replacement, run tests and archive checks, review the Git diff/privacy, and leave a local preview. When the user explicitly requests publication of the reviewed changes, finalize the release, commit and push main, then verify deployment and live data.

- Production repository: `billgpt/billgpt.github.io`; Pages URL: `https://billgpt.github.io/`. Push only reviewed changes on main. Never commit credentials or private machine paths.

- If `gh` is unavailable on PATH, check `~/.local/bin/gh`. Use the configured GitHub credential helper; never print tokens.

- The displayed website name is BillGPT (banner, page title and copied-workout header). The user selected https://billgpt.github.io/ as the free neutral production URL.
