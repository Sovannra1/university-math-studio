---
name: write-calculus-subtopic
description: Procedure for writing a new Calculus sub-topic (slides, detailed reading, worked examples, practice exercises, interactive graphs) in the Math Web App and verifying it.
---

# Write Calculus Sub-Topic Workflow

Follow these steps whenever authoring or expanding a Calculus sub-topic in this workspace:

1. **Inspect target metadata and sibling schema**:
   - Read `src/data/subjects.json` for the sub-topic's `id`, `titleKh`, and `descriptionKh`.
   - Inspect a completed sibling sub-topic in the target `src/data/calculus/*.json` to match the exact schema:
     - `slides` (~20 slides): `slideNumber`, `slideType` (`objective`, `intuition`, `definition`, `example`, `practice`, `summary`), `heading`, `formulaBox`, `bullets`, `teacherNotes`, optional `visualGraph`, `practiceAnswer`.
     - `detailedReading`: `introduction`, `sections` (`subHeading`, `content`, optional `visualGraph`, `examples`), `summary`.
     - `workedExamples` (3 tiers: `Easy`, `Medium`, `Hard`): `id`, `difficulty`, `problem`, `steps`, `finalAnswer`.
     - `practiceExercises` (6 MCQs): `id`, `type: "mcq"`, `question`, `options`, `correctIndex`, `hint`, `explanation`.
     - `videos`: `id`, `titleKh`, `duration`, `youtubeId`, `outline`.

2. **Terminology audit (mandatory)**:
   - Follow `.agents/rules/khmer-math-terminology.md`.
   - List all technical terms for the sub-topic and look them up in `src/data/mathDictionary.json` before drafting any Khmer prose.
   - If new terms are needed, note them and sync both `mathDictionary.json` and `mathDictionary.csv` after user confirmation.

3. **Interactive graphs (`SlideGraph.jsx`)**:
   - Reuse existing presets in `src/components/lesson-tabs/SlideGraph.jsx` where appropriate.
   - For any new interactive preset, add: (a) legend entry in `PRESET_LEGENDS`, (b) `useState` hook(s), (c) `<Mafs>` (or SVG) render block, and (d) interactive slider/button controls.

4. **Insert content safely via Python**:
   - Write/insert large JSON sub-topics using a Python script (`encoding="utf-8"`, `json.dumps(..., ensure_ascii=False, indent=2)`) rather than hand-editing large JSON files, to prevent LaTeX backslash escaping mistakes.
   - In PowerShell, run inline Python via `@' ... '@ | python -`.

5. **Validate before finishing**:
   - Verify JSON parses cleanly, all `$` and `$$` delimiters are balanced, no stray control characters (`\t`, `\b`, `\f`) exist in LaTeX strings, and every referenced `visualGraph.preset` exists in `SlideGraph.jsx`.
   - Run `npm.cmd run build` (PowerShell execution policy blocks `npm.ps1`) and confirm the build passes with 0 errors.
