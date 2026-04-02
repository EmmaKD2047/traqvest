// /**
//  * stock.service.js
//  * Fetches data from Yahoo Finance (price/chart) and AlphaVantage (fundamentals).
//  *
//  * Yahoo Finance endpoint:
//  *   Chart (price + history):   /v8/finance/chart/:symbol
//  *
//  * AlphaVantage endpoint:
//  *   Fundamentals (PE, PB, etc): /query?function=OVERVIEW&symbol=...
//  *
//  * getStock(symbol)       → price + history only (fast, lightweight)
//  * getFundamentals(symbol) → PE, PB, EPS, dividend, beta, market cap etc
//  * getFullStock(symbol)   → both merged into one object (used by most endpoints)
//  */

// import fetch from "node-fetch";
// import {
//   transformStockData,
//   transformFundamentals,
//   transformFullStock,
// } from "../utils/transform.js";
// import { toYahooSymbol } from "../utils/sectors.js";

// // AlphaVantage API key - get free key from https://www.alphavantage.co/api/
// const ALPHAVANTAGE_API_KEY = 'ES9856V8OEYPOOOY' // Replace with real key
// const ALPHAVANTAGE_BASE = "https://www.alphavantage.co/query";

// const YAHOO_HEADERS = {
//   "User-Agent": "Mozilla/5.0",
//   Accept: "application/json",
//   "Accept-Encoding": "gzip, deflate, br",
//   "Accept-Language": "en-US,en;q=0.9",
// };

// // ─── Internal fetchers ─────────────────────────────────────────────────────

// async function fetchChart(symbol) {
//   // Always use .LG suffix for Yahoo Finance
//   const yahooSymbol = toYahooSymbol(symbol);
//   const url = `https://query1.finance.yahoo.com/v8/finance/chart/${yahooSymbol}?range=5y&interval=1d`;

//   const response = await fetch(url, { headers: YAHOO_HEADERS });

//   if (!response.ok) {
//     throw new Error(
//       `Yahoo chart request failed for ${symbol}: HTTP ${response.status}`,
//     );
//   }

//   const data = await response.json();

//   if (data?.chart?.error) {
//     throw new Error(
//       `Yahoo Finance error for ${symbol}: ${data.chart.error.description}`,
//     );
//   }

//   return data;
// }

// async function fetchFundamentalsAlphaVantage(symbol) {
//   try {
//     // Use plain symbol for AlphaVantage (no .LG)
//     const plainSymbol = symbol.replace(".LG", "").toUpperCase();
//     const url = `${ALPHAVANTAGE_BASE}?function=OVERVIEW&symbol=${plainSymbol}&apikey=${ALPHAVANTAGE_API_KEY}`;

//     console.log(`[AlphaVantage] Fetching fundamentals for ${plainSymbol}`);

//     const response = await fetch(url);

//     if (!response.ok) {
//       throw new Error(`HTTP ${response.status}`);
//     }

//     const data = await response.json();

//     // Check if we got valid data
//     if (data.Error || data.Note || !data.Symbol) {
//       console.warn(
//         `[AlphaVantage] Invalid response for ${plainSymbol}:`,
//         data.Error || data.Note || "Unknown error",
//       );
//       throw new Error("No data returned");
//     }

//     console.log(`[AlphaVantage] ✓ SUCCESS for ${plainSymbol}`);

//     // Transform AlphaVantage response to our format
//     return {
//       symbol: plainSymbol,
//       companyName: data.Name || plainSymbol,
//       sector: data.Sector || null,
//       industry: data.Industry || null,
//       description: data.Description || null,
//       website: data.Website || null,
//       employees: data.EmployeeCount ? parseInt(data.EmployeeCount) : null,

//       // Valuation multiples
//       pe: data.PERatio ? parseFloat(data.PERatio) : null,
//       pb: data.PriceToBookRatio ? parseFloat(data.PriceToBookRatio) : null,
//       eps: data.EPS ? parseFloat(data.EPS) : null,
//       evEbitda: data.EVtoRevenue ? parseFloat(data.EVtoRevenue) : null,

//       // Dividend
//       divYield: data.DividendYield ? parseFloat(data.DividendYield) * 100 : 0,
//       divRate: data.DividendPerShare ? parseFloat(data.DividendPerShare) : 0,

//       // Risk & Size
//       beta: data.Beta ? parseFloat(data.Beta) : null,
//       marketCap: data.MarketCapitalization
//         ? parseInt(data.MarketCapitalization)
//         : null,
//       marketCapFormatted: data.MarketCapitalization
//         ? `${(parseInt(data.MarketCapitalization) / 1e9).toFixed(2)}B`
//         : null,

//       // Financial metrics
//       debtToEquity: data.DebtToEquityRatio
//         ? parseFloat(data.DebtToEquityRatio)
//         : null,
//       returnOnEquity: data.ReturnOnEquityTTM
//         ? parseFloat(data.ReturnOnEquityTTM) * 100
//         : null,
//       revenueGrowth: data.RevenueGrowthTTM
//         ? parseFloat(data.RevenueGrowthTTM) * 100
//         : null,
//     };
//   } catch (err) {
//     console.warn(`[AlphaVantage] Failed for ${symbol}:`, err.message);
//     return null;
//   }
// }

// // ─── Public service functions ──────────────────────────────────────────────

// /**
//  * Price and chart history only.
//  * Used when you only need the quick price card on Search screen.
//  */
// export async function getStock(symbol) {
//   const chartData = await fetchChart(symbol);
//   return transformStockData(chartData, symbol.toUpperCase());
// }

// /**
//  * Fundamentals only: PE, PB, EPS, dividend, beta, market cap, company info.
//  * Used internally and by /api/valuation/:symbol.
//  */
// export async function getFundamentals(symbol) {
//   const fundamentals = await fetchFundamentalsAlphaVantage(symbol);
//   if (!fundamentals) {
//     // Return minimal object if AlphaVantage fails
//     return {
//       symbol: symbol.toUpperCase(),
//       companyName: symbol,
//       sector: null,
//       industry: null,
//       pe: null,
//       pb: null,
//       eps: null,
//       evEbitda: null,
//       divYield: 0,
//       divRate: 0,
//       beta: null,
//       marketCap: null,
//       marketCapFormatted: null,
//       debtToEquity: null,
//       returnOnEquity: null,
//       revenueGrowth: null,
//       description: null,
//       employees: null,
//       website: null,
//     };
//   }
//   return fundamentals;
// }

// /**
//  * Full stock object: price + history + all fundamentals merged.
//  * This is what most of your UI screens actually need.
//  * Used by /api/stock/:symbol, /api/valuation/:symbol, /api/compare.
//  */
// export async function getFullStock(symbol) {
//   // Fetch both in parallel — faster than sequential awaits
//   const [chartData, fundamentals] = await Promise.all([
//     fetchChart(symbol),
//     getFundamentals(symbol),
//   ]);

//   const priceData = transformStockData(chartData, symbol.toUpperCase());

//   // Merge price data + fundamentals
//   return {
//     // Identity (from fundamentals)
//     symbol: fundamentals.symbol || symbol.toUpperCase(),
//     companyName: fundamentals.companyName,
//     sector: fundamentals.sector,
//     industry: fundamentals.industry,
//     currency: priceData.currency,
//     exchangeName: priceData.exchangeName,

//     // Price data (from chart)
//     price: priceData.price,
//     previousClose: priceData.previousClose,
//     change: priceData.change,
//     changePercent: priceData.changePercent,
//     high52w: priceData.high52w,
//     low52w: priceData.low52w,
//     history: priceData.history,

//     // Fundamentals (from AlphaVantage)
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

// /**
//  * Fetch multiple stocks in parallel.
//  * Used by /api/compare and /api/top-picks.
//  * Failed symbols are filtered out rather than crashing the whole request.
//  */
// export async function getMultipleStocks(symbols) {
//   const results = await Promise.allSettled(
//     symbols.map((symbol) => getFullStock(symbol)),
//   );

//   return results.filter((r) => r.status === "fulfilled").map((r) => r.value);
// }

import YahooFinance from 'yahoo-finance2';

const yahooFinance = new YahooFinance();

export async function fetchRawYahooData(symbol) {

  // ✅ calculate date range manually
  const period2 = new Date(); // now
  const period1 = new Date();
  const now = Math.floor(Date.now() / 1000);
  const fiveYearsAgo = now - (5 * 365 * 24 * 60 * 60);
  period1.setMonth(period1.getMonth() - 6); // 6 months ago

  const chart = await yahooFinance.chart(symbol, {
    period1: fiveYearsAgo,
    period2,
    interval: '1d'
  });

  const summary = await yahooFinance.quoteSummary(symbol, {
    modules: [
      'price',
      'summaryDetail',
      'defaultKeyStatistics',
      'financialData'
    ]
  });

  return {
    chart,
    summary
  };
}

export async function fetchProcessedStockData(symbol) {
  const { summary, chart } = await fetchRawYahooData(symbol);

  const s = summary?.quoteSummary?.result?.[0] || null;
  const c = chart?.chart?.result?.[0] || null;

  const closes = c?.indicators?.quote?.[0]?.close ?? [];

  return {
    symbol,

    // 📊 PRICE
    price: s?.price?.regularMarketPrice?.raw ?? null,
    marketCap: s?.price?.marketCap?.raw ?? null,

    // 📊 VALUATION
    pe: s?.summaryDetail?.trailingPE?.raw ?? null,
    forwardPE: s?.summaryDetail?.forwardPE?.raw ?? null,
    pb: s?.defaultKeyStatistics?.priceToBook?.raw ?? null,
    evToEbitda: s?.defaultKeyStatistics?.enterpriseToEbitda?.raw ?? null,

    // 📊 EARNINGS
    eps: s?.defaultKeyStatistics?.trailingEps?.raw ?? null,
    forwardEps: s?.defaultKeyStatistics?.forwardEps?.raw ?? null,

    // 📊 PROFITABILITY
    roe: s?.financialData?.returnOnEquity?.raw ?? null,
    profitMargin: s?.financialData?.profitMargins?.raw ?? null,
    operatingMargin: s?.financialData?.operatingMargins?.raw ?? null,

    // 📊 GROWTH
    revenueGrowth: s?.financialData?.revenueGrowth?.raw ?? null,
    earningsGrowth: s?.financialData?.earningsGrowth?.raw ?? null,

    // 📊 HEALTH
    debtToEquity: s?.financialData?.debtToEquity?.raw ?? null,
    currentRatio: s?.financialData?.currentRatio?.raw ?? null,

    // 📊 DIVIDENDS
    dividendYield: s?.summaryDetail?.dividendYield?.raw ?? null,

    // 📈 CHART
    history: closes.filter((v) => v !== null),
  };
}
