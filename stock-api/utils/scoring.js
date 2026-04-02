/**
 * scoring.js
 * Scores each metric for a stock and produces an overall valuation result.
 * All scores are 0–100. Higher = better value.
 */

import { sectorBenchmarks } from './benchmarks.js';

// ─── Individual metric scorers ─────────────────────────────────────────────

export function scorePE(pe, sector) {
  if (pe === null || pe <= 0) return { label: 'n/a', score: 50 };

  const { cheap, fair } = sectorBenchmarks[sector]?.pe ??
    sectorBenchmarks.industrial.pe;

  if (pe < cheap) return { label: 'very cheap', score: 90 };
  if (pe < fair)  return { label: 'cheap', score: 75 };
  if (pe < fair * 1.5) return { label: 'fair', score: 55 };
  return { label: 'expensive', score: 30 };
}

export function scorePB(pb, sector) {
  if (pb === null || pb <= 0) return { label: 'n/a', score: 50 };

  const { cheap, fair } = sectorBenchmarks[sector]?.pb ??
    sectorBenchmarks.industrial.pb;

  if (pb < cheap) return { label: 'cheap', score: 85 };
  if (pb < fair)  return { label: 'fair', score: 60 };
  return { label: 'expensive', score: 35 };
}

export function scoreDividend(yieldPct, sector) {
  if (yieldPct === null) return { label: 'n/a', score: 40 };

  const { strong } = sectorBenchmarks[sector]?.dividend ??
    sectorBenchmarks.industrial.dividend;

  if (yieldPct > strong)       return { label: 'strong', score: 90 };
  if (yieldPct > strong / 2)   return { label: 'good', score: 70 };
  if (yieldPct > 0)            return { label: 'weak', score: 45 };
  return { label: 'none', score: 20 };
}

// scoreBeta was imported in valuation_service.js but never defined — added here
export function scoreBeta(beta) {
  if (beta === null) return { label: 'n/a', score: 50 };

  if (beta < 0.5)  return { label: 'very stable', score: 90 };
  if (beta < 0.8)  return { label: 'stable', score: 80 };
  if (beta < 1.0)  return { label: 'low risk', score: 70 };
  if (beta < 1.3)  return { label: 'moderate', score: 55 };
  if (beta < 1.7)  return { label: 'volatile', score: 35 };
  return { label: 'very volatile', score: 20 };
}

export function scoreEvEbitda(evEbitda, sector) {
  if (evEbitda === null || evEbitda <= 0) return { label: 'n/a', score: 50 };

  const { cheap, fair } = sectorBenchmarks[sector]?.evEbitda ??
    sectorBenchmarks.industrial.evEbitda;

  if (evEbitda < cheap) return { label: 'cheap', score: 85 };
  if (evEbitda < fair)  return { label: 'fair', score: 60 };
  return { label: 'expensive', score: 30 };
}

// ─── Fair value helpers ────────────────────────────────────────────────────

/**
 * Simple Graham Number-style fair value using EPS and a baseline P/E.
 * Uses the sector's "fair" P/E as the multiplier.
 */
export function calculateFairValue(eps, sector) {
  if (!eps || eps <= 0) return null;
  const multiplier = sectorBenchmarks[sector]?.pe?.fair ?? 15;
  return parseFloat((eps * multiplier).toFixed(2));
}

/**
 * Margin of safety as a percentage.
 * Positive = stock is below fair value (undervalued).
 * Negative = stock is above fair value (expensive).
 */
export function marginOfSafety(price, fairValue) {
  if (!price || !fairValue) return null;
  return parseFloat((((fairValue - price) / fairValue) * 100).toFixed(2));
}

// ─── Overall score ─────────────────────────────────────────────────────────

/**
 * Weighted overall score out of 100.
 * Weights reflect what matters most for NGX value investing.
 */
export function overallScore({ pe, pb, beta, dividend, evEbitda }) {
  const weights = {
    pe:       0.30,
    pb:       0.20,
    dividend: 0.20,
    beta:     0.15,
    evEbitda: 0.15,
  };

  const score =
    (pe       ?? 50) * weights.pe +
    (pb       ?? 50) * weights.pb +
    (dividend ?? 50) * weights.dividend +
    (beta     ?? 50) * weights.beta +
    (evEbitda ?? 50) * weights.evEbitda;

  return Math.round(score);
}

// ─── Verdict ───────────────────────────────────────────────────────────────

/**
 * Final verdict shown in the UI verdict strip.
 * Combines overall score with margin of safety for a robust result.
 */
export function getVerdict(overallScore, marginOfSafety) {
  // Strong undervalued: high score AND positive margin
  if (overallScore >= 70 && marginOfSafety !== null && marginOfSafety > 10) {
    return { label: 'undervalued', description: 'Trading well below fair value. Strong buy candidate.' };
  }

  // Moderately undervalued
  if (overallScore >= 60 && marginOfSafety !== null && marginOfSafety > 0) {
    return { label: 'undervalued', description: 'Trading below fair value. Metrics look attractive.' };
  }

  // Fairly valued
  if (overallScore >= 50 || (marginOfSafety !== null && marginOfSafety > -10)) {
    return { label: 'fair', description: 'Trading near fair value. Watch for a better entry point.' };
  }

  // Expensive
  return { label: 'expensive', description: 'Trading above fair value. Growth expectations may already be priced in.' };
}