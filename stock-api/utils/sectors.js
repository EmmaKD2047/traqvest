/**
 * sectors.js
 * Maps NGX ticker symbols to internal sector keys.
 * Covers both bare tickers (from Angular frontend search)
 * and .LG suffixed tickers (from Yahoo Finance responses).
 * Add new stocks here as you expand coverage.
 */

export const sectorMap = {
  // ── Industrials / Materials ───────────────────────────────────────────────
  DANGCEM: "Industrial",
  "DANGCEM.LG": "Industrial",
  BUACEMENT: "Industrial",
  "BUACEMENT.LG": "Industrial",
  WAPCO: "Industrial",
  "WAPCO.LG": "Industrial",
  JBERGER: "Industrial",
  "JBERGER.LG": "Industrial",

  // ── Banking / Financials ──────────────────────────────────────────────────
  GTCO: "banking",
  "GTCO.LG": "Banking",
  ZENITHBANK: "Banking",
  "ZENITHBANK.LG": "Banking",
  ACCESSCORP: "Banking",
  "ACCESSCORP.LG": "Banking",
  UBA: "Banking",
  "UBA.LG": "Banking",
  FBNH: "Banking",
  "FBNH.LG": "Banking",
  STANBIC: "Banking",
  "STANBIC.LG": "Banking",
  FIDELITYBK: "Banking",
  "FIDELITYBK.LG": "Banking",

  // ── Telecoms ──────────────────────────────────────────────────────────────
  MTNN: "telecom",
  "MTNN.LG": "telecom",
  AIRTELAFRI: "telecom",
  "AIRTELAFRI.LG": "telecom",

  // ── Consumer Goods / FMCG ────────────────────────────────────────────────
  NESTLE: "consumer",
  "NESTLE.LG": "consumer",
  UNILEVER: "consumer",
  "UNILEVER.LG": "consumer",
  NB: "consumer",
  "NB.LG": "consumer",
  INTBREW: "consumer",
  "INTBREW.LG": "consumer",
  PRESCO: "consumer",
  "PRESCO.LG": "consumer",

  // ── Oil & Gas / Energy ────────────────────────────────────────────────────
  SEPLAT: "energy",
  "SEPLAT.LG": "energy",
  TOTAL: "energy",
  "TOTAL.LG": "energy",
  ARDOVA: "energy",
  "ARDOVA.LG": "energy",

  // ── Insurance ────────────────────────────────────────────────────────────
  MANSARD: "insurance",
  "MANSARD.LG": "insurance",
  AIICO: "insurance",
  "AIICO.LG": "insurance",
};

/**
 * Normalises a symbol for Yahoo Finance.
 * - Nigerian stocks (DANGCEM, GTCO, etc.): adds .LG suffix
 * - US/international stocks (AAPL, MSFT, etc.): returns as-is
 */
export function toYahooSymbol(ticker) {
  const bare = ticker.replace(".LG", "").toUpperCase();

  // Only add .LG for known Nigerian stocks
  if (sectorMap[bare]) {
    return `${bare}.LG`;
  }

  // Return bare symbol for US/international stocks
  return bare;
}

export function toBareSymbol(ticker) {
  return ticker.replace(".LG", "").toUpperCase();
}

export function getSector(symbol) {
  const upper = symbol.toUpperCase();
  return sectorMap[upper] ?? sectorMap[toYahooSymbol(upper)] ?? "industrial";
}

// All tickers Traqvest supports — bare symbols, no .LG
export const SUPPORTED_TICKERS = [
  "DANGCEM",
  "BUACEMENT",
  "WAPCO",
  "JBERGER",
  "GTCO",
  "ZENITHBANK",
  "ACCESSCORP",
  "UBA",
  "FBNH",
  "STANBIC",
  "FIDELITYBK",
  "MTNN",
  "AIRTELAFRI",
  "NESTLE",
  "UNILEVER",
  "NB",
  "INTBREW",
  "PRESCO",
  "SEPLAT",
  "TOTAL",
  "ARDOVA",
  "MANSARD",
  "AIICO",
];
