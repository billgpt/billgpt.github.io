# BillGPT

A buildless static website for informal sharing of backup swimming workouts within a Masters group. No backend, accounts, tracking, advertising, dependencies or external AI calls. Workout generation remains independent in the user's ChatGPT Swimming project; this repository only stores, checks and displays supplied workouts.

GitHub Pages publication was approved on December 18, 2026.

- Repository: [billgpt/billgpt.github.io](https://github.com/billgpt/billgpt.github.io)
- Website: [BillGPT](https://billgpt.github.io/)
- Source: main branch; deployment: GitHub Actions; HTTPS: required.
- Initial HTTPS deployment verified on December 18, 2026. At initial verification the archive contained 31 workouts for December 1–31, 2026, with no missing dates. Future dates are stored in advance and remain blocked in the date-selection interface.

## Structure

- `index.html`, `styles.css` — accessible page and responsive light/dark styling.
- `app.js` — date navigation, safe rendering, loading, copying and retry behavior.
- `freestyle.js` — original four-pose freestyle artwork and banner motion.
- `dates.mjs` — Eastern dates, strict record validation and plain-text copy formatting.
- `workout-format.mjs` — blank-line grouping, indentation and existing heading detection.
- `data/workouts.json` — publication-ready workout archive.
- `data-management.mjs`, `scripts/workouts.mjs` — shared batch validation, merging and gap reports; no workout generation.
- `scripts/routine.mjs` — static prompt date substitution and guarded routine publication.
- `tests/*.test.mjs` — Node tests, without third-party libraries.
- `robots.txt`, `.nojekyll` — indexing discouragement and buildless hosting support.
- `AGENTS.md` — persistent project requirements.
- `WORKOUT_EXPORT_PROMPT.md` — reusable format prompt for the independent Swimming project.
- `scripts/build-site.mjs`, `.github/workflows/pages.yml` — static-file allowlist and automatic GitHub Pages deployment.

## Local preview and tests

Codex runs the preview for you at <http://127.0.0.1:8001/?date=2026-12-12>. Build first with `node scripts/build-site.mjs`; the server command is `python3 -m http.server 8001 --bind 127.0.0.1 --directory dist`. Serve only the public allowlist, including locally. Reload after changes. Module imports and JSON loading require HTTP rather than opening index.html directly.

```sh
node --test tests/*.test.mjs
node scripts/workouts.mjs check
node --check app.js
```

The banner uses the rounded freestyle swimmer at 85% of its original size. The pixel-art alternative is available only locally with `?swimmer=pixel`. Click or tap the lane, or focus it and press Space, to pause or resume. Reduced-motion preferences start the swimmer paused. Returning to a hidden or restored page resumes active playback and respects a paused swimmer. Check both directions and the outward breath once per full cycle at narrow and wide widths.

Tests cover Eastern midnight/DST, calendar boundaries, strict records, duplicates, batch modes, metadata screening, gap reports, formatting and exact copy text. Browser checks should cover date selection and history, empty/error states, mobile wrapping, heading weight and clipboard paste. Clipboard requires HTTPS or localhost. If access fails, a read-only text field offers the complete original copy text for manual copying, preserving indentation and metadata.

## Behavior and presentation

Today uses America/New_York and the device clock. The date control shows the full weekday and date. Date selection and previous/next arrows load immediately and update `?date=YYYY-MM-DD`. Browser back/forward restores dates. Invalid URLs and public future-date URLs fall back to today. Future selection is blocked on the public site. The loopback-hosted local preview allows future dates for review; missing dates show a friendly message and failed requests have a retry button. Date bounds refresh on focus and every 30 seconds; a displayed workout stays stable across midnight. The banner includes the website version (v1.4), maintained in index.html, with matching stylesheet and script URL version parameters to avoid stale cached files.

The existing design uses a single rounded panel, blue header, centered date and calendar control, prominent total distance and adjacent Copy button. The distance appears once above the workout, followed by the muted note “Adjust intervals as needed.” A small, muted, right-aligned acknowledgment sits outside and below the rounded panel. It automatically follows the device's light/dark preference. Workouts have compact line spacing and larger gaps between blank-line-separated blocks. Lines introducing more-indented content are bolded as functional labels. Indentation margins keep mobile continuation lines aligned. No sections are mandatory and no headings are invented by the renderer.

## Four-field JSON format

The file is a UTF-8 JSON array with one SCY record per date and an optional LCM record for the same date. Each record has exactly these fields:

| Field | Requirement |
| --- | --- |
| `date` | Valid calendar date in `YYYY-MM-DD`, years 0001–9999; Eastern calendar day, no timestamp. Unique per pool. |
| `totalDistance` | Positive whole distance with matching units, e.g. `3,600 yards` or `3,600 meters`. Commas are optional. |
| `pool` | Exactly `Short course yards` (SCY, 25 yards) or `Long course meters` (LCM, 50 meters). |
| `text` | Nonempty swimming instructions as plain text. |

Use `\n` inside JSON strings for newlines and `\n\n` between distinct blocks. Use four spaces per indentation level, not tabs. Keep related repeats and instructions in the same block. Escape double quotes as `\"` and backslashes as `\\`; Unicode symbols such as × can appear directly. No comments, trailing commas, Markdown or HTML. The browser treats content as text, not markup.

Only swimming instructions, functional set labels (for example “3 rounds”, “Pull” or “Main set”), intervals, equipment requirements, training cues and yardage belong in text. No workout titles, jokes, quips, invented set names, historical source references, generation rationale or internal validation notes. Generation should produce compliant content; import checks provide a second review.

The SCY/LCM switch appears beside the interval note only when both courses are available. Each date opens in SCY, including after browser Back or Forward. The switch updates the distance and instructions immediately. Copy uses the selected variant's distance, pool and exact text after the website name and date. Display wrapping does not add hard newlines.

## Checking and importing batches

Codex can execute these commands for you. Input files use the same four-field array format. The tool validates the entire proposed result before writing and leaves the archive untouched on rejection. It never edits text, changes intervals or recalculates yardage. Records are sorted by date when saved. Writes use a temporary file followed by atomic replacement.

```sh
# Validate current data and report missing dates through today or the latest entry.
node scripts/workouts.mjs check

# Optionally specify the inclusive range to audit.
node scripts/workouts.mjs check --from 2026-12-01 --through 2026-12-31

# Dry run: add new dates or LCM alternatives to existing dates.
node scripts/workouts.mjs append /path/to/batch.json

# Dry run: replace matching date/pool pairs and add new ones.
node scripts/workouts.mjs replace-dates /path/to/batch.json

# Dry run: replace the whole archive; omitted dates will be removed.
node scripts/workouts.mjs replace-all /path/to/batch.json
```

For exceptional manual imports, review the dry run and repeat with `--write` to apply it. Routine publication uses the command below. Review the Git diff and rerun tests. Duplicate date/pool pairs within any batch are always rejected, including replacement modes. Append never overwrites. Missing dates are reported, not generated or treated as fatal errors. For an empty archive supply `--from` to establish an audit start date.

Validation rejects missing/extra fields, wrong types, invalid calendar dates, duplicate date/pool pairs, unpaired LCM records, wrong pool configuration and malformed distance text. Import screening also rejects tabs, carriage returns, indentation outside four-space multiples and common internal/source markers. This is a conservative heuristic: it may flag legitimate source-like prose, and cannot reliably detect every joke, invented label or paraphrased private reference. The independent Swimming project must review content before export; investigate flagged input and edit the external source only with authorization. Distance arithmetic, training suitability and swimming-content accuracy remain independent responsibilities.

## Privacy and deployment

GitHub Pages uses the `Publish BillGPT` GitHub Actions workflow on every push to `main`, with manual workflow dispatch also available. The workflow runs all tests and archive checks, prepares the `dist/` allowlist, and deploys the artifact. No paid services or custom domain are used.

Only nine files are served: index.html, styles.css, app.js, freestyle.js, dates.mjs, workout-format.mjs, data/workouts.json, robots.txt and .nojekyll. Build with `node scripts/build-site.mjs`. Documentation, tests, import tools, the prompt template and Git metadata are excluded from the hosted website. The public repository still exposes its reviewed source, documentation, tests and committed history.

Before the first public push the repository is audited and the unpublished history is consolidated to exclude removed material. No source inputs, identifiers, private adaptation records or credentials belong in this repository. Audit each incoming batch and its Git diff before publishing.

The complete workout JSON, including future dates, is publicly accessible; the UI restriction is not access control. The noindex meta tag discourages indexing. robots.txt also disallows crawling when served at a domain root; a GitHub project site cannot control the owner's domain-root robots file.

## Local review and publishing

Implement and verify website changes and workout imports locally first. Multiple changes can accumulate in local Git commits and be reviewed together at <http://127.0.0.1:8001/>. Codex only pushes to the production repository when the user explicitly requests publication of the reviewed changes.

Increment the displayed minor version once per approved publication, including routine workout imports (for example, v0.4 to v0.5). Update the banner label and CSS/script URL version parameters in index.html and the version reference above in the same commit. Local previews and documentation-only changes do not increment the release.

### Optimized routine commands

Ask “give me the generation prompt through January 7, 2027” or attach workouts.json and ask “publish it.” Codex runs the commands; no terminal work is required from you.

```sh
# Return the static export prompt with only missing date ranges substituted.
node scripts/routine.mjs prompt 2027-01-07

# Validate without writing, committing or contacting GitHub.
node scripts/routine.mjs import /path/to/workouts.json

# Explicit publication: validate, merge, test, bump release, commit, push, check deployment.
node scripts/routine.mjs import /path/to/workouts.json --publish

# Only with explicit authorization to replace matching dates.
node scripts/routine.mjs import /path/to/workouts.json --replace-dates --publish

# Require additional coverage; default covers earliest archive date through today/latest entry.
node scripts/routine.mjs import /path/to/workouts.json --through 2027-01-07 --publish

# Check a pending deployment without importing or creating another release.
node scripts/routine.mjs status FULL_COMMIT_SHA
```

Use the separate LCM prompt in WORKOUT_EXPORT_PROMPT.md for existing dates. Import an LCM-only JSON batch with the usual append command. Only SCY dates count toward required coverage. If you replace an SCY workout, check whether the corresponding LCM version also needs an update.

Keep incoming files outside the repository. Publishing requires a clean `main`, the expected production remote, and HEAD equal to fetched origin/main. Untracked files, staged edits and unpublished development commits stop the command. The tooling is active locally immediately; installing it requires no website publication or version bump. If local tooling commits have not yet been synchronized to GitHub, the publication guard will stop a future release until those commits are explicitly reviewed and synchronized. Website changes still require their own review. The prompt command reads dates programmatically, emits no historical descriptions and repeats the unchanged template for each contiguous gap. An empty archive requires `prompt THROUGH --from START`.

The routine reuses `prepareBatch`, `validateWorkouts`, `contentIssues`, `missingDates`, the existing Node suite, archive check and allowlisted build test. All historical records and incoming text strings survive unchanged; only explicitly requested matching-date replacement is supported. Gaps are fatal in this pipeline, even though the lower-level import tool only reports them. Duplicate date/pool pairs, invalid records, suspicious metadata and bad indentation stop publication. No model reviews or rewrites the JSON. The release updates only data/workouts.json, the four index.html version references and README's version reference.

Precommit failures restore the three release files and unstage them. A failed/uncertain push retains the local commit for investigation; never rerun the import to recover it. Deployment may still be pending when the command returns. Use `status` with that commit to confirm Actions success and byte-for-byte live archive/HTML agreement. Live caches may require a later status retry. No force pushes or automatic reset of existing history occur. Avoid concurrent edits while the release command runs.

Eliminated routine work: prompt rewriting, historical-text loading for date discovery, model-by-model prose review, large JSON diffs, repeated repository/history audits, browser/visual/clipboard testing and hand-edited documentation. Tests, schema/format/privacy screening, gap checks, exact string preservation, clean-tree/remote guards and deployment verification remain. Deeper investigation happens on failure or relevant code changes. The one automatic README version update preserves the existing release policy. No quota savings percentage is guaranteed.

Limitations: free-form workout arithmetic, training suitability and subtle jokes/private references cannot be reliably validated by existing deterministic heuristics. The independent Swimming project must check these before export. This pipeline does not generate workouts or claim automated semantic quality assurance. Privacy protection relies on the audited repository baseline, metadata screening, the public-file allowlist and blocking unrelated changes; uncertain provenance requires deeper review.

Use WORKOUT_EXPORT_PROMPT.md only in the independent ChatGPT Swimming project. Archive updates remain ordinary Git commits; review and publish a revert to roll back.

## Routine pipeline verification

All 22 Node tests pass, including disposable-repository checks for conflicts, gaps, unrelated/staged changes, wrong branch/remote, unpublished commits, precommit rollback, exact text preservation and intended-file commits. Network push is stubbed in tests. Archive and syntax checks pass; the existing 31 December workouts and website version are unchanged. Real publication and live deployment of the new pipeline have not been exercised during local implementation review.

## Historical verification (December 18, 2026)

The December 16–31 batch was replaced with the supplied interval-bearing revision on December 18. All 16 written yardage totals were checked. Source workout lines and send-offs were preserved, while workout titles, source IDs and adaptation notes (including generic breathing and interval disclaimers) were excluded. Four-space indentation and blank lines between blocks were normalized. December 1–15 remains unchanged.

December coverage: 31 unique workouts, December 1–31, 2026, no gaps. Today's December 18 workout is present. The incoming December 16–31 written set totals were independently checked. Presentation and swimming content remain unchanged by deployment preparation; the local-preview footer was removed.

All 13 tests pass locally and in GitHub Actions. Live HTTPS assets and workout JSON match the reviewed local files byte-for-byte. All 31 December dates are present without gaps or duplicates, including December 18 (today at verification). Live browser checks confirmed automatic Eastern-date selection, historical date navigation and direct links, future-date fallback and date-picker maximum, desktop/mobile layout, dark-mode styling, block spacing and aligned mobile wrapping.

HTTPS Copy reports success. The browser automation clipboard returns empty data and a native-editor verification attempt timed out, so a complete clipboard paste round trip could not be confirmed. Automated copy-format tests verify exact workout text and whitespace; this tooling limitation is not evidence of a website copy failure.

Documentation, prompt template, local tools and Git paths return HTTP 404 from the Pages site. They remain intentionally public in the audited GitHub source repository. Old unpublished history and snapshot refs were purged before the initial push, and generic commit identity avoids exposing local machine identity. Future workouts remain directly readable in the JSON, as intended.

The public display name is BillGPT, including the page title and copied-workout header. The production repository is billgpt/billgpt.github.io and the public URL is https://billgpt.github.io/.
