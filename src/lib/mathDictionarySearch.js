/**
 * Accent-insensitive (Latin/French) & Khmer-safe search utility
 * for the trilingual (KH • EN • FR) University Mathematics Dictionary.
 */

export function normalizeSearchText(str) {
  if (!str) return "";
  return String(str)
    .toLowerCase()
    .normalize("NFD")
    // Strip Latin combining accents only (preserves Khmer vowels/coeng in U+1780..U+17FF)
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’'`]/g, "'")
    .trim();
}

export function searchDictionaryEntries(
  entries = [],
  { query = "", category = "all", letter = "ALL" } = {}
) {
  const normQuery = normalizeSearchText(query);
  const tokens = normQuery ? normQuery.split(/\s+/).filter(Boolean) : [];

  const scored = [];

  for (const entry of entries) {
    if (category && category !== "all" && entry.category !== category) {
      continue;
    }
    if (letter && letter !== "ALL" && entry.letter !== letter) {
      continue;
    }

    if (tokens.length === 0) {
      scored.push({ entry, score: 0 });
      continue;
    }

    const normKh = normalizeSearchText(entry.kh);
    const normEn = normalizeSearchText(entry.en);
    const normFr = normalizeSearchText(entry.fr);
    const normAliases = (entry.aliases || []).map(normalizeSearchText);
    const normDefKh = normalizeSearchText(entry.defKh);
    const normDefEn = normalizeSearchText(entry.defEn);

    const combined = `${normKh} ${normEn} ${normFr} ${normAliases.join(" ")} ${normDefKh} ${normDefEn}`;

    // All whitespace-separated tokens must match somewhere
    let allMatched = true;
    for (const tok of tokens) {
      if (!combined.includes(tok)) {
        allMatched = false;
        break;
      }
    }
    if (!allMatched) continue;

    // Relevance ranking
    let score = 10;
    if (normKh === normQuery || normEn === normQuery || normFr === normQuery) {
      score = 120;
    } else if (normAliases.some((a) => a === normQuery)) {
      score = 105;
    } else if (
      normKh.startsWith(normQuery) ||
      normEn.startsWith(normQuery) ||
      normFr.startsWith(normQuery)
    ) {
      score = 85;
    } else if (normAliases.some((a) => a.startsWith(normQuery))) {
      score = 72;
    } else if (
      normKh.includes(normQuery) ||
      normEn.includes(normQuery) ||
      normFr.includes(normQuery)
    ) {
      score = 55;
    } else if (normAliases.some((a) => a.includes(normQuery))) {
      score = 45;
    } else if (
      tokens.every(
        (t) => normKh.includes(t) || normEn.includes(t) || normFr.includes(t)
      )
    ) {
      score = 40;
    } else if (normDefKh.includes(normQuery) || normDefEn.includes(normQuery)) {
      score = 24;
    }

    scored.push({ entry, score });
  }

  if (tokens.length > 0) {
    scored.sort(
      (a, b) =>
        b.score - a.score ||
        a.entry.en.localeCompare(b.entry.en, "en", { sensitivity: "base" })
    );
  }

  return scored.map((s) => s.entry);
}
