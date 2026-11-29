#!/usr/bin/env node
/**
 * Trilingual Math Dictionary Excel / CSV Sync Utility
 *
 * Usage:
 *   npm run dict:export   -> Exports src/data/mathDictionary.json to src/data/mathDictionary.csv (Excel-ready UTF-8 BOM)
 *   npm run dict:import   -> Validates KaTeX & imports src/data/mathDictionary.csv back into src/data/mathDictionary.json
 */

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const katex = require("katex");

const ROOT = process.cwd();
const JSON_PATH = path.join(ROOT, "src", "data", "mathDictionary.json");
const CSV_PATH = path.join(ROOT, "src", "data", "mathDictionary.csv");

const HEADERS = [
  "id",
  "category",
  "kh",
  "en",
  "fr",
  "formula",
  "defKh",
  "defEn",
  "aliases",
];

function csvEscape(val) {
  const s = val == null ? "" : String(val);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function parseCsv(text) {
  const cleaned = text.replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (inQuotes) {
      if (ch === '"') {
        if (cleaned[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\r") {
      if (cleaned[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

function slugify(str) {
  return String(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function exportCsv() {
  const data = JSON.parse(fs.readFileSync(JSON_PATH, "utf8"));
  const lines = [HEADERS.join(",")];

  for (const e of data.entries) {
    const row = [
      e.id,
      e.category,
      e.kh,
      e.en,
      e.fr,
      e.formula || "",
      e.defKh || "",
      e.defEn || "",
      (e.aliases || []).join(" | "),
    ];
    lines.push(row.map(csvEscape).join(","));
  }

  // UTF-8 BOM ensures Microsoft Excel displays Khmer Unicode accurately
  fs.writeFileSync(CSV_PATH, "\uFEFF" + lines.join("\r\n") + "\r\n", "utf8");
  console.log(`Exported ${data.entries.length} entries -> ${CSV_PATH}`);
  console.log("You can now open src/data/mathDictionary.csv in Excel or Google Sheets, edit terms, save as UTF-8 CSV, and run: npm run dict:import");
}

function importCsv() {
  if (!fs.existsSync(CSV_PATH)) {
    console.error(`File not found: ${CSV_PATH}\nRun "npm run dict:export" first.`);
    process.exit(1);
  }

  const currentJson = JSON.parse(fs.readFileSync(JSON_PATH, "utf8"));
  const validCategories = new Set(
    currentJson.categories.map((c) => c.id).filter((id) => id !== "all")
  );

  const rows = parseCsv(fs.readFileSync(CSV_PATH, "utf8"));
  if (rows.length < 2) {
    console.error("CSV file has no data rows.");
    process.exit(1);
  }

  const headerMap = {};
  rows[0].forEach((h, idx) => {
    headerMap[h.trim()] = idx;
  });

  for (const required of ["category", "kh", "en", "fr"]) {
    if (headerMap[required] === undefined) {
      console.error(`Missing required column "${required}" in CSV header.`);
      process.exit(1);
    }
  }

  const get = (row, col) =>
    headerMap[col] !== undefined ? (row[headerMap[col]] || "").trim() : "";

  const entries = [];
  const seenIds = new Set();
  const errors = [];
  const mathRegex = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g;

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    const rowNum = i + 1;
    const en = get(row, "en");
    const kh = get(row, "kh");
    const fr = get(row, "fr");
    const category = get(row, "category") || "algebra";
    const formula = get(row, "formula");
    const defKh = get(row, "defKh");
    const defEn = get(row, "defEn");
    const aliasesRaw = get(row, "aliases");
    const aliases = aliasesRaw
      ? aliasesRaw
          .split("|")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    if (!en || !kh) {
      errors.push(`Row ${rowNum}: "en" and "kh" are required.`);
      continue;
    }

    if (!validCategories.has(category)) {
      errors.push(
        `Row ${rowNum} (${en}): invalid category "${category}". Allowed: ${[
          ...validCategories,
        ].join(", ")}`
      );
      continue;
    }

    let id = get(row, "id") || slugify(en);
    if (seenIds.has(id)) {
      let suffix = 2;
      while (seenIds.has(`${id}-${suffix}`)) suffix++;
      id = `${id}-${suffix}`;
    }
    seenIds.add(id);

    // Validate KaTeX syntax in kh, formula, defKh, defEn
    for (const [fieldName, textVal] of [
      ["kh", kh],
      ["formula", formula],
      ["defKh", defKh],
      ["defEn", defEn],
    ]) {
      const singleDollars = textVal.replace(/\$\$/g, "").match(/\$/g);
      if (singleDollars && singleDollars.length % 2 !== 0) {
        errors.push(`Row ${rowNum} (${en}) [${fieldName}]: Unbalanced $ math delimiter.`);
        continue;
      }
      mathRegex.lastIndex = 0;
      let m;
      while ((m = mathRegex.exec(textVal)) !== null) {
        try {
          katex.renderToString(m[1] || m[2], {
            displayMode: Boolean(m[1]),
            throwOnError: true,
            strict: false,
          });
        } catch (err) {
          errors.push(`Row ${rowNum} (${en}) [${fieldName}] KaTeX error: ${err.message}`);
        }
      }
    }

    const firstAscii = (
      en
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .match(/[A-Za-z]/) || ["A"]
    )[0].toUpperCase();

    entries.push({
      id,
      letter: firstAscii,
      en,
      fr,
      kh,
      aliases,
      category,
      formula,
      defKh,
      defEn,
    });
  }

  if (errors.length > 0) {
    console.error(`Import aborted with ${errors.length} error(s):`);
    for (const err of errors.slice(0, 20)) console.error("  -", err);
    process.exit(1);
  }

  entries.sort((a, b) => a.en.localeCompare(b.en, "en", { sensitivity: "base" }));

  const updated = {
    meta: {
      ...currentJson.meta,
      totalTerms: entries.length,
    },
    categories: currentJson.categories,
    entries,
  };

  fs.writeFileSync(JSON_PATH, JSON.stringify(updated, null, 2) + "\n", "utf8");
  console.log(`SUCCESS! Imported ${entries.length} validated entries into ${JSON_PATH}`);
}

const mode = process.argv[2];
if (mode === "export") {
  exportCsv();
} else if (mode === "import") {
  importCsv();
} else {
  console.log("Usage:\n  node scripts/dict-csv.mjs export\n  node scripts/dict-csv.mjs import");
  process.exit(1);
}
