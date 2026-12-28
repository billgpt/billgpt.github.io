# Reusable export prompt

Replace the date range before using this in the independent ChatGPT Swimming project. This repository does not generate workouts.

```text
Export workouts for [START DATE]–[END DATE] as a downloadable UTF-8 JSON file containing an array with one object per date.

Use exactly four fields per workout:
[
  {
    "date": "YYYY-MM-DD",
    "totalDistance": "3,600 yards",
    "pool": "Short course yards",
    "text": "Swimming instructions here"
  }
]

Formatting:
- Use \n for line breaks and \n\n between distinct training blocks.
- Use four spaces per indentation level; keep related repetitions and instructions together.
- Do not hard-wrap long lines or use Markdown/HTML.
- Functional set labels are fine; no mandatory headings.
- Include only swimming instructions, intervals, equipment and training cues: no titles, jokes, invented set names, source references, generation notes or validation commentary.
- Do not include generic breathing or send-off disclaimers.

Include every requested date exactly once. Confirm the stated yardage matches the written sets. Return valid JSON with no extra fields, comments or surrounding text in the downloadable file.
```

## Optional LCM alternatives

Use this separately for dates with existing SCY workouts. Supply the exact SCY originals from the Swimming project or the public BillGPT archive.

```text
Use the Swimming project's LCM adaptation rules to convert the existing BillGPT SCY workouts for [START DATE] through [END DATE], inclusive, to a 50-meter pool. Use the exact SCY originals for those dates. If any are missing, ask for them before proceeding.

Preserve each day's training intent, set structure, strokes, equipment and cues. Adapt distances, repeats and send-offs for LCM. Check that every repeat fits a 50-meter pool and that the sets sum to the stated meter total.

Return a downloadable UTF-8 JSON array of LCM records only, one per date. Use exactly four fields: "date" (YYYY-MM-DD), "pool" ("Long course meters"), "totalDistance" (a string like "3,600 meters"), and "text" (plain swimming instructions with intervals). Use \n for line breaks, \n\n between training blocks and four spaces per indentation level. Use functional labels only. Exclude titles, jokes, source references, metadata, commentary and disclaimers.
```
