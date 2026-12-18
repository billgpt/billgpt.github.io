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
