/**
 * valuation.service.js
 * Takes a full stock object (from getFullStock) and produces
 * the complete valuation result needed by the Valuation screen.
 *
 * evaluateStock(data)     → full valuation with scores, verdict, fair value
 * compareStocks(stocks[]) → ranks multiple stocks for the Compare screen
 * getTopPicks(stocks[])   → filters and sorts undervalued stocks
 */

import { getSector } from '../utils/sectors.js';
import {
  scorePE,
  scorePB,
  scoreBeta,
  scoreDividend,
  scoreEvEbitda,
  calculateFairValue,
  marginOfSafety,
  overallScore,
  getVerdict,
} from '../utils/scoring.js';

// ─── Single stock evaluation ───────────────────────────────────────────────

export function evaluateStock(data) {
  // Use the sector from the full stock object, falling back to sectorMap lookup
  const sector = getSector(data.symbol);

  // Score each metric individually
  const peScore    = scorePE(data.pe, sector);
  const pbScore    = scorePB(data.pb, sector);
  const betaScore  = scoreBeta(data.beta);
  const divScore   = scoreDividend(data.divYield, sector);
  const evScore    = scoreEvEbitda(data.evEbitda, sector);

  // Fair value and margin of safety
  const fairValue = calculateFairValue(data.eps, sector);
  const margin    = marginOfSafety(data.price, fairValue);

  // Weighted overall score
  const overall = overallScore({
    pe:       peScore.score,
    pb:       pbScore.score,
    beta:     betaScore.score,
    dividend: divScore.score,
    evEbitda: evScore.score,
  });

  // Final verdict
  const verdict = getVerdict(overall, margin);

  return {
    // Identity
    symbol:      data.symbol,
    companyName: data.companyName,
    sector,
    currency:    data.currency ?? 'NGN',
    exchangeName: data.exchangeName ?? 'NGX',

    // Price
    price:         data.price,
    previousClose: data.previousClose,
    change:        data.change,
    changePercent: data.changePercent,
    high52w:       data.high52w,
    low52w:        data.low52w,
    history:       data.history,

    // Fundamentals
    pe:          data.pe,
    pb:          data.pb,
    eps:         data.eps,
    evEbitda:    data.evEbitda,
    divYield:    data.divYield,
    beta:        data.beta,
    marketCap:   data.marketCap,
    marketCapFormatted: data.marketCapFormatted,
    debtToEquity:   data.debtToEquity,
    returnOnEquity: data.returnOnEquity,
    revenueGrowth:  data.revenueGrowth,

    // Valuation results
    fairValue,
    upside:  margin,          // positive = undervalued, negative = expensive
    verdict: verdict.label,   // 'undervalued' | 'fair' | 'expensive'
    verdictDescription: verdict.description,
    overallScore: overall,    // 0-100

    // Individual metric scores (for the score breakdown grid in the UI)
    scores: {
      pe:       { score: peScore.score,   label: peScore.label },
      pb:       { score: pbScore.score,   label: pbScore.label },
      beta:     { score: betaScore.score, label: betaScore.label },
      dividend: { score: divScore.score,  label: divScore.label },
      evEbitda: { score: evScore.score,   label: evScore.label },
    },
  };
}

// ─── Multi-stock comparison ────────────────────────────────────────────────

/**
 * Evaluates an array of full stock objects and returns comparison data.
 * Identifies the winner per metric for the Compare screen's green highlighting.
 */
export function compareStocks(stocks) {
  // Evaluate each stock
  const evaluated = stocks.map((s) => evaluateStock(s));

  if (evaluated.length === 0) return { stocks: [], winners: {} };

  // Find the best value in each metric (lower is better for PE/PB/EV,
  // higher is better for dividend, score, and upside)
  const winners = {
    pe:           findWinner(evaluated, 'pe',           'lowest'),
    pb:           findWinner(evaluated, 'pb',           'lowest'),
    divYield:     findWinner(evaluated, 'divYield',     'highest'),
    upside:       findWinner(evaluated, 'upside',       'highest'),
    overallScore: findWinner(evaluated, 'overallScore', 'highest'),
  };

  // Mark each stock's cells
  const stocksWithWinners = evaluated.map((stock) => ({
    ...stock,
    isWinner: {
      pe:           stock.symbol === winners.pe,
      pb:           stock.symbol === winners.pb,
      divYield:     stock.symbol === winners.divYield,
      upside:       stock.symbol === winners.upside,
      overallScore: stock.symbol === winners.overallScore,
    },
    isBestPick: stock.symbol === winners.overallScore,
  }));

  return {
    stocks: stocksWithWinners,
    winners,
    recommendation: buildRecommendation(stocksWithWinners, winners),
  };
}

// ─── Top picks ─────────────────────────────────────────────────────────────

/**
 * From a list of evaluated stocks, returns the top undervalued picks
 * sorted by overall score descending.
 * Used by /api/top-picks to pre-populate the watchlist suggestions.
 */
export function getTopPicks(stocks, limit = 5) {
  return stocks
    .map((s) => evaluateStock(s))
    .filter((s) => s.verdict === 'undervalued' || s.upside > 0)
    .sort((a, b) => b.overallScore - a.overallScore)
    .slice(0, limit)
    .map((s) => ({
      symbol:      s.symbol,
      companyName: s.companyName,
      price:       s.price,
      change:      s.change,
      changePercent: s.changePercent,
      pe:          s.pe,
      divYield:    s.divYield,
      upside:      s.upside,
      overallScore: s.overallScore,
      verdict:     s.verdict,
    }));
}

// ─── Helpers ───────────────────────────────────────────────────────────────

function findWinner(stocks, field, direction) {
  const valid = stocks.filter(
    (s) => s[field] !== null && s[field] !== undefined
  );
  if (valid.length === 0) return null;

  const winner = valid.reduce((best, current) => {
    if (direction === 'lowest') return current[field] < best[field] ? current : best;
    return current[field] > best[field] ? current : best;
  });

  return winner.symbol;
}

function buildRecommendation(stocks, winners) {
  const bestStock = stocks.find((s) => s.isBestPick);
  if (!bestStock) return null;

  const reasons = [];
  if (bestStock.isWinner.pe)       reasons.push(`best P/E value (${bestStock.pe?.toFixed(1)}×)`);
  if (bestStock.isWinner.divYield) reasons.push(`highest dividend yield (${bestStock.divYield?.toFixed(1)}%)`);
  if (bestStock.isWinner.upside)   reasons.push(`strongest upside (+${bestStock.upside?.toFixed(1)}%)`);

  return {
    symbol:      bestStock.symbol,
    companyName: bestStock.companyName,
    verdict:     bestStock.verdict,
    overallScore: bestStock.overallScore,
    reasons,
    summary: `${bestStock.companyName} scores best across the comparison — ${reasons.join(', ')}.`,
  };
}