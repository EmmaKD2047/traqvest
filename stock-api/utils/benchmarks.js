/**
 * benchmarks.js
 * NGX sector benchmarks used for valuation scoring.
 * Values are calibrated for the Nigerian market — not US/EU averages.
 *
 * pe.cheap  → below this P/E = very cheap
 * pe.fair   → between cheap and fair = fairly valued, above fair = expensive
 * pb.cheap  → below this P/B = cheap
 * pb.fair   → between cheap and fair = fair, above = expensive
 * dividend.strong → above this yield % = strong dividend payer
 */

export const sectorBenchmarks = {
  industrial: {
    pe: { cheap: 12, fair: 20 },
    pb: { cheap: 2, fair: 4 },
    dividend: { strong: 5 },
    evEbitda: { cheap: 6, fair: 10 },
  },

  banking: {
    pe: { cheap: 8, fair: 14 },
    pb: { cheap: 1.5, fair: 3 },
    dividend: { strong: 6 },
    evEbitda: { cheap: 4, fair: 8 },
  },

  telecom: {
    pe: { cheap: 15, fair: 25 },
    pb: { cheap: 3, fair: 6 },
    dividend: { strong: 4 },
    evEbitda: { cheap: 5, fair: 9 },
  },

  consumer: {
    pe: { cheap: 14, fair: 22 },
    pb: { cheap: 2.5, fair: 5 },
    dividend: { strong: 4 },
    evEbitda: { cheap: 7, fair: 12 },
  },

  energy: {
    pe: { cheap: 10, fair: 18 },
    pb: { cheap: 1.5, fair: 3 },
    dividend: { strong: 5 },
    evEbitda: { cheap: 4, fair: 7 },
  },

  insurance: {
    pe: { cheap: 7, fair: 12 },
    pb: { cheap: 1, fair: 2 },
    dividend: { strong: 5 },
    evEbitda: { cheap: 4, fair: 8 },
  },
};