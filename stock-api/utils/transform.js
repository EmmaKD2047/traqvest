// /**
//  * transform.js
//  * Converts raw Yahoo Finance API responses into clean objects
//  * used by every endpoint in the API.
//  *
//  * Yahoo Finance gives us two endpoints:
//  *   1. /v8/finance/chart/:symbol       → price, history
//  *   2. /v11/finance/quoteSummary/:symbol → fundamentals (PE, PB, EPS, etc.)
//  *
//  * transformStockData()      → from chart endpoint (price + history)
//  * transformFundamentals()   → from quoteSummary endpoint (PE, PB, EPS, etc.)
//  * transformFullStock()      → merges both into one complete stock object
//  */

// // ─── Chart endpoint ────────────────────────────────────────────────────────

// export function transformStockData(data, symbol) {
//   if (!data?.chart?.result?.[0]) {
//     throw new Error(`No chart data returned for symbol: ${symbol}`);
//   }

//   const result = data.chart.result[0];
//   const meta = result.meta;

//   // Yahoo includes nulls for non-trading days — filter them out
//   const rawPrices = result.indicators?.quote?.[0]?.close ?? [];
//   const history = rawPrices.filter((p) => p !== null);

//   const price = meta.regularMarketPrice ?? null;
//   const prevClose = meta.previousClose ?? meta.chartPreviousClose ?? null;

//   return {
//     symbol,
//     price,
//     previousClose: prevClose,
//     change: price !== null && prevClose !== null ? price - prevClose : null,
//     changePercent:
//       price !== null && prevClose !== null
//         ? ((price - prevClose) / prevClose) * 100
//         : null,
//     high52w: meta.fiftyTwoWeekHigh ?? null,
//     low52w: meta.fiftyTwoWeekLow ?? null,
//     currency: meta.currency ?? "NGN",
//     exchangeName: meta.exchangeName ?? "NGX",
//     history, // array of up to 30 closing prices, no nulls
//   };
// }

// // ─── quoteSummary endpoint ─────────────────────────────────────────────────

// export function transformFundamentals(data, symbol) {
//   if (!data?.quoteSummary?.result?.[0]) {
//     throw new Error(`No fundamentals data returned for symbol: ${symbol}`);
//   }

//   const result = data.quoteSummary.result[0];

//   // Yahoo splits fundamentals across several modules
//   const summary = result.summaryDetail ?? {};
//   const stats = result.defaultKeyStatistics ?? {};
//   const financials = result.financialData ?? {};
//   const profile = result.assetProfile ?? {};

//   // Try multiple sources for company name
//   const companyName =
//     profile.longName ||
//     profile.shortName ||
//     summary.longName ||
//     stats.companyName ||
//     symbol;

//   return {
//     symbol,
//     // Valuation multiples
//     peRatio: (summary.trailingPE?.raw ?? stats.trailingEps?.raw) ? null : null,
//     // Yahoo puts PE in different places depending on the stock type
//     pe: summary.trailingPE?.raw ?? financials.trailingPE?.raw ?? null,
//     pb: stats.priceToBook?.raw ?? null,
//     eps: stats.trailingEps?.raw ?? null,
//     evEbitda: stats.enterpriseToEbitda?.raw ?? null,

//     // Dividend
//     divYield: summary.dividendYield?.raw
//       ? summary.dividendYield.raw * 100 // Yahoo returns 0.062 — we want 6.2
//       : 0,
//     divRate: summary.dividendRate?.raw ?? 0,

//     // Risk
//     beta: summary.beta?.raw ?? null,

//     // Size
//     marketCap: summary.marketCap?.raw ?? stats.marketCap?.raw ?? null,
//     marketCapFormatted: summary.marketCap?.fmt ?? stats.marketCap?.fmt ?? null,

//     // Company info
//     sector: profile.sector ?? null,
//     industry: profile.industry ?? null,
//     companyName: companyName,
//     description: profile.longBusinessSummary ?? null,
//     employees: profile.fullTimeEmployees ?? null,
//     website: profile.website ?? null,

//     // Extra stats
//     debtToEquity: financials.debtToEquity?.raw ?? null,
//     returnOnEquity: financials.returnOnEquity?.raw
//       ? financials.returnOnEquity.raw * 100
//       : null,
//     revenueGrowth: financials.revenueGrowth?.raw
//       ? financials.revenueGrowth.raw * 100
//       : null,
//   };
// }

// // ─── Merged object used by most endpoints ─────────────────────────────────

// export function transformFullStock(chartData, fundamentalsData, symbol) {
//   const price = transformStockData(chartData, symbol);
//   const fundamentals = transformFundamentals(fundamentalsData, symbol);

//   return {
//     // Identity
//     symbol,
//     companyName: fundamentals.companyName,
//     sector: fundamentals.sector,
//     industry: fundamentals.industry,
//     currency: price.currency,
//     exchangeName: price.exchangeName,

//     // Price data
//     price: price.price,
//     previousClose: price.previousClose,
//     change: price.change,
//     changePercent: price.changePercent,
//     high52w: price.high52w,
//     low52w: price.low52w,
//     history: price.history,

//     // Fundamentals
//     pe: fundamentals.pe,
//     pb: fundamentals.pb,
//     eps: fundamentals.eps,
//     evEbitda: fundamentals.evEbitda,
//     divYield: fundamentals.divYield,
//     divRate: fundamentals.divRate,
//     beta: fundamentals.beta,
//     marketCap: fundamentals.marketCap,
//     marketCapFormatted: fundamentals.marketCapFormatted,
//     debtToEquity: fundamentals.debtToEquity,
//     returnOnEquity: fundamentals.returnOnEquity,
//     revenueGrowth: fundamentals.revenueGrowth,

//     // Company info
//     description: fundamentals.description,
//     employees: fundamentals.employees,
//     website: fundamentals.website,
//   };
// }

export function mapStockData(symbol, raw) {
  const { chart, summary } = raw;

  return {
    symbol,
    companyName: summary?.price?.longName ?? summary?.price?.shortName ?? null,
    exchangeName: summary?.price.exchangeName,

    // PRICE
    price: summary?.price?.regularMarketPrice ?? null,
    marketCap: summary?.price?.marketCap ?? null,
    change: summary?.price?.regularMarketChange ?? null,
    changePercent: summary?.price?.regularMarketChangePercent ?? null,
    beta: summary?.defaultKeyStatistics.beta ?? null,

    // VALUATION
    pe: summary?.summaryDetail?.trailingPE ?? null,
    forwardPE: summary?.summaryDetail?.forwardPE ?? null,
    pb: summary?.defaultKeyStatistics?.priceToBook ?? null,
    evToEbitda: summary?.defaultKeyStatistics?.enterpriseToEbitda ?? null,

    // EARNINGS
    eps: summary?.defaultKeyStatistics?.trailingEps ?? null,
    forwardEps: summary?.defaultKeyStatistics?.forwardEps ?? null,

    // PROFITABILITY
    roe: summary?.financialData?.returnOnEquity ?? null,
    profitMargin: summary?.financialData?.profitMargins ?? null,
    operatingMargin: summary?.financialData?.operatingMargins ?? null,
    
    // GROWTH
    revenueGrowth: summary?.financialData?.revenueGrowth ?? null,
    earningsGrowth: summary?.financialData?.earningsGrowth ?? null,

    // FINANCIAL HEALTH
    debtToEquity: summary?.financialData?.debtToEquity ?? null,
    currentRatio: summary?.financialData?.currentRatio ?? null,

    // DIVIDENDS
    dividendYield: summary?.summaryDetail?.dividendYield ?? null,

    high52w: summary?.summaryDetail.fiftyTwoWeekHigh,
    low52w: summary?.summaryDetail.fiftyTwoWeekLow,
    
    // HISTORY
    history: chart?.quotes?.map((q) => q.close).filter(Boolean) ?? [],
    summaryData: summary,
  };
}
