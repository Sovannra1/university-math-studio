---
trigger: always_on
---

# Khmer Math Terminology (Math Web App)

Before writing or editing any lesson content (`src/data/**`, slide/graph captions, `src/data/subjects.json`):

1. **Always check `src/data/mathDictionary.json` first**: Look up every technical term (`en`, `fr`, `kh`, `aliases`) and use the dictionary's exact Khmer spelling (e.g. `អ៊ិចស្ប៉ូណង់ស្យែល`, `អ៊ីពែបូលីក`, `អនុគមន៍អពិជគណិត`, `ការរកដេរីវេដោយប្រើលោការីត`, `ច្បាប់បណ្តាក់`, `ការប្រាក់សមាសជាប់`).
2. **Use natural academic Khmer — never translate word-for-word**: Prefer established RUPP / MoEYS Khmer math & physics terms. Avoid awkward literal translations (e.g. use `ដំណយចុះ` for exponential decay instead of `រលួយ`; `ច្បាប់ចុះត្រជាក់របស់ Newton` instead of `ច្បាប់ត្រជាក់`; `ការបំបែកវិទ្យុសកម្ម` for radioactive decay; `បណ្តុំបាក់តេរី` for bacterial culture). If unsure about a term, propose options to the user before committing.
3. **Sync new technical terms to the dictionary**: When a lesson introduces terms missing from `mathDictionary.json`, propose the Khmer wording for user approval, then add each entry to BOTH `src/data/mathDictionary.json` (with `id`, `letter`, `en`, `fr`, `kh`, `aliases`, `category`, `formula`, `defKh`, `defEn`) and `src/data/mathDictionary.csv`, maintaining alphabetical order by `letter` and updating `meta.totalTerms`.
4. **Keep terminology consistent across lessons**: Use the exact same Khmer term for the same mathematical concept across all chapters, slides, readings, graphs, and exercises.
5. **Include English/French terms on first mention**: Keep the English (or French) technical term in parentheses on first mention in a slide or reading section, matching the style of `mathDictionary.json`.
