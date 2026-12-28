# Project requirements

- Masters Workouts is for informal backup swimming workouts within a Masters group. Use buildless HTML, CSS and JavaScript, with no backend, accounts, analytics, advertising, external fonts, paid services or AI APIs.
- Workout generation remains independent in the user's ChatGPT Swimming project, including phone use. Never implement generation here or invent workouts.
- Make routine implementation decisions independently. Ask about material changes to functionality, cost, privacy or maintainability.
- The user approved initial GitHub Pages publication on December 18, 2026. As of December 19, 2026, default to implementing and verifying changes locally, including workout imports, and accumulate changes for the user's review. Publish only when the user explicitly asks to publish the reviewed changes. Execute needed commands yourself.
- Keep changes focused, preserve user work, and explain necessary user involvement plainly.

# Website behavior and presentation

- Use America/New_York for today, including DST. On the public site, block future dates through every interface and dated URL; future JSON records may still be publicly hosted. Allow future dates in the loopback-hosted local preview for developer review.
- Date-picker and previous/next changes load immediately and update the shareable URL. Keep copy, browser history, missing-workout and retry states. No Show workout, Back to today or separate permalink controls.
- Preserve the preferred rounded panel, muted blue header, centered date with chevrons/calendar, prominent distance and adjacent Copy button. Display total distance once above the workout; place a small, muted, right-aligned source-workout acknowledgment below the rounded panel. Use sans-serif type, automatic light/dark mode, mobile-first responsive layout and accessible controls. Preserve the approved production freestyle animation unless explicitly asked to change it. No tagline or additional footer.
- Use four spaces per indentation level and blank lines between distinct training blocks. Keep related repetitions and instructions together. Wrap lines at their indentation; use compact line spacing and larger block gaps.
- Bold existing functional labels introducing indented content. Do not impose mandatory headings or sections. Keep copied output as the original plain-text data, including blank lines and indentation.

# Data and privacy

- Use exactly four fields in each `data/workouts.json` record: date, totalDistance, pool and text. Each date has one SCY record (`Short course yards`, 25 yards) and optionally one LCM record (`Long course meters`, 50 meters). Match units to the pool. Show the SCY/LCM switch only for paired dates. Reset to SCY on date changes and copy the displayed variant.
- Published text contains only swimming instructions, functional set labels, intervals, equipment requirements, training cues and yardage. Exclude workout titles, quips, jokes, invented names, source identifiers, provenance, generation rationale and internal validation commentary.
- Generation should supply compliant formatting. Repository checks are a second check, not a generator or automatic content editor.
- Use `node scripts/workouts.mjs` for checking, appending, replacing dates or replacing the entire archive. Dry-run before --write; routine publishing uses scripts/routine.mjs and its programmatic preflight. Reject duplicate date/pool pairs, unpaired LCM, malformed records, bad indentation and suspected internal metadata. Report SCY gaps. Append LCM-only batches normally. Replacement matches date and pool and preserves the other variant.
- Never silently remove, rewrite or correct swimming content during import. Reject or flag questionable prose for review; apply only explicitly authorized content changes. Heuristics cannot reliably identify every joke or invented label, so generation must check content before export; investigate flagged input rather than rewriting it. Routine data publishing follows the bounded checks below.
- For website/deployment changes, audit changed files and newly introduced history/refs for private material; perform a comprehensive audit when provenance is uncertain. Routine data-only publication uses the already audited baseline and strict clean-checkout/remote checks below. Keep credentials, local environment files and dependencies out of Git. Preserve search-indexing discouragement; it is not access control.

# Development and verification

- Keep README.md current with structure, testing, data, import modes, limitations and deployment instructions.
- Run `node --test tests/*.test.mjs`, `node scripts/workouts.mjs check`, and relevant syntax checks after data/logic changes.
- Verify affected browser behavior and mobile wrapping locally; verify actual clipboard paste when copying changes if tools permit. Report any verification limitation honestly.
- Leave a working local preview available for review. Local Git commits may accumulate between releases. Do not push to GitHub or deploy during local review. Do not claim deployment readiness without reporting missing workouts or other outstanding issues.

# Publishing

- Increment the visible website version by one minor release for each approved publication, including workout-data updates (v1.0 → v1.1 → v1.2, etc.), unless the user requests a specific release number. A batch of locally reviewed changes consumes one release number. Update the label and CSS/script URL version parameters in index.html and the version reference in README.md in the same commit. Local previews and documentation-only edits do not consume a release number.
- Deploy through GitHub Pages using the main-branch GitHub Actions workflow. Keep free GitHub hosting; no custom domain or paid services.
- Build with `node scripts/build-site.mjs`; only the explicit public-file allowlist goes into dist/. Never host the repository root or private source inputs.
- Maintain WORKOUT_EXPORT_PROMPT.md as the reusable export-format prompt for the independent Swimming project. Do not add generation logic.
- For routine supplied batches use the routine workflow below. For website changes or exceptional imports, inspect the relevant changes, run checks and leave a local preview. Publish only on explicit request.

- Production repository: `billgpt/billgpt.github.io`; Pages URL: `https://billgpt.github.io/`. Push only reviewed changes on main. Never commit credentials or private machine paths.

- If `gh` is unavailable on PATH, check `~/.local/bin/gh`. Use the configured GitHub credential helper; never print tokens.

- The displayed website name is BillGPT (banner, page title and copied-workout header). The user selected https://billgpt.github.io/ as the free neutral production URL.

# Routine data publishing (overrides general development workflow for data-only requests)

- Routine scripts and instructions are local project tooling, active immediately without website publication or a version bump. Do not push or deploy merely to install/update tooling.

- A request to publish an attached JSON batch authorizes the routine command to validate, import, increment the release, commit and push that batch. A request to import without publishing authorizes only a dry run; do not infer publication.
- For a generation prompt through a date, run `node scripts/routine.mjs prompt YYYY-MM-DD`. Return its output verbatim. The static WORKOUT_EXPORT_PROMPT.md is never rewritten or reasoned about routinely. For an empty archive supply `--from YYYY-MM-DD`. Multiple gaps produce one unchanged template per contiguous missing range. Never load historical descriptions into model context to find dates.
- Keep attachments outside the repository. Run `node scripts/routine.mjs import /path/to/workouts.json --publish` for an explicitly requested publication. Append is the default. Add `--replace-dates` only when replacement is explicitly authorized; whole-archive replacement remains an exceptional development task. Optional `--through YYYY-MM-DD` requires coverage at least through that date. Without `--publish` this command is a validation-only dry run.
- Execute established scripts; do not reimplement their logic, use subagents, reread the repository/history, manually review each workout, print workout text or large JSON diffs. Generation checks arithmetic and swimming quality; deterministic repository screening is a second check with documented limits. Never silently edit swimming content.
- The command rejects validation failures, date collisions, coverage gaps, dirty checkout, an unexpected remote, or local commits not already on origin/main. It preserves historical records, stages only the archive and mechanical release references, runs existing tests/archive/syntax/public-file checks, then commits and pushes. Pending website changes must be reviewed/published separately; never bypass this guard to bundle unrelated changes.
- Do not repeat browser/visual/clipboard tests, comprehensive history audits or documentation edits for data-only releases. README's version substitution is automatic. Investigate further only on failure or when relevant website, workflow, validation or documentation files change.
- If deployment is pending, run `node scripts/routine.mjs status FULL_COMMIT_SHA` to check Actions and compare live data/version. Do not reimport after a commit or uncertain push. Resolve failed checks or push/deployment failures before continuing.
- Routine final responses contain only imported date coverage, workout count, validation status, commit and deployment status. Never claim completion while deployment remains pending. There is no promised Codex quota reduction percentage.
