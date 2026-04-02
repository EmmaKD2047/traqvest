export function buildValuation(data, history, symbol) {
  const price = data.price?.regularMarketPrice ?? 0;
  const pe = data.summaryDetail?.trailingPE ?? 0;
  const eps = data.defaultKeyStatistics?.trailingEps ?? 0;
  const pb = data.defaultKeyStatistics?.priceToBook ?? 0;
  const dividendYield = data.summaryDetail?.dividendYield ?? 0;
  const marketCap = data.price?.marketCap ?? 0;

  // simple fair value
  const fairPE = 15;
  const fairValue = eps * fairPE;

  const upside = price
    ? ((fairValue - price) / price) * 100
    : 0;

  let verdict = 'fair';
  if (upside > 15) verdict = 'undervalued';
  else if (upside < -15) verdict = 'expensive';

  return {
    symbol,
    price,
    pe,
    pb,
    eps,
    dividendYield,
    marketCap,
    upside,
    verdict,
    history
  };
}