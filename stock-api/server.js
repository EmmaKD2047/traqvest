// import express from "express";
// import cors from "cors";
// import { getStock, getFullStock } from "./services/stock.service.js";
// import { evaluateStock } from "./services/valuation.service.js";

// const app = express();
// const PORT = 3000;

// app.use(cors());

// const cache = {};

// async function getStockWithCache(symbol) {
//   if (cache[symbol] && Date.now() - cache[symbol].ts < 60_000) {
//     return cache[symbol].data;
//   }

//   const data = await getFullStock(symbol);
//   cache[symbol] = { ts: Date.now(), data };
//   return data;
// }

// app.get("/api/stocks", async (req, res) => {
//   const symbols = req.query.symbols.split(",");

//   try {
//     const results = await Promise.all(
//       symbols.map((symbol) => getStockWithCache(symbol)),
//     );

//     res.json({ success: true, data: results });
//   } catch (err) {
//     console.error("Error fetching stocks:", err.message);
//     res
//       .status(500)
//       .json({ success: false, error: err.message || "Failed to fetch stocks" });
//   }
// });

// app.get("/api/stock/:symbol", async (req, res) => {
//   try {
//     const data = await getStockWithCache(req.params.symbol);
//     res.json({ success: true, data });
//   } catch (err) {
//     console.error("Error fetching stock:", err.message);
//     res
//       .status(500)
//       .json({ success: false, error: err.message || "Failed to fetch stock" });
//   }
// });

// app.get("/api/compare", async (req, res) => {
//   const symbols = req.query.symbols.split(",");

//   try {
//     const stocks = await Promise.all(
//       symbols.map(async (symbol) => {
//         const raw = await getStockWithCache(symbol); // fetch + transform
//         return evaluateStock(raw); // valuation
//       }),
//     );

//     res.json({ success: true, data: stocks });
//   } catch (err) {
//     console.error("Error comparing stocks:", err.message);
//     res.status(500).json({
//       success: false,
//       error: err.message || "Failed to compare stocks",
//     });
//   }
// });

// app.get("/api/valuation/:symbol", async (req, res) => {
//   try {
//     const raw = await getStockWithCache(req.params.symbol);
//     const valuation = evaluateStock(raw);
//     res.json({ success: true, data: valuation });
//   } catch (err) {
//     console.error("Error fetching valuation:", err.message);
//     res.status(500).json({
//       success: false,
//       error: err.message || "Failed to fetch valuation",
//     });
//   }
// });

// app.get("/api/top-picks", async (req, res) => {
//   const limit = parseInt(req.query.limit) || 5;
//   try {
//     // This would need a list of popular symbols - placeholder for now
//     const popularSymbols = [
//       "AAPL",
//       "MSFT",
//       "GOOGL",
//       "TSLA",
//       "META",
//       "AMZN",
//       "NVDA",
//     ];
//     const picks = await Promise.all(
//       popularSymbols.slice(0, limit).map(async (symbol) => {
//         const raw = await getStockWithCache(symbol);
//         const valuation = evaluateStock(raw);
//         return {
//           symbol: valuation.symbol,
//           companyName: valuation.companyName,
//           price: valuation.price,
//           change: valuation.change,
//           changePercent: valuation.changePercent,
//           pe: valuation.pe,
//           divYield: valuation.divYield,
//           upside: valuation.upside,
//           overallScore: valuation.overallScore,
//           verdict: valuation.verdict,
//         };
//       }),
//     );
//     res.json({ success: true, data: picks });
//   } catch (err) {
//     console.error("Error fetching top picks:", err.message);
//     res.status(500).json({
//       success: false,
//       error: err.message || "Failed to fetch top picks",
//     });
//   }
// });

// app.get("/api/search", async (req, res) => {
//   const query = req.query.q || "";
//   try {
//     // This would need a database or search service - placeholder for now
//     // Returns matching symbols based on query
//     const mockResults = [
//       {
//         symbol: "AAPL",
//         companyName: "Apple Inc.",
//         sector: "Technology",
//         price: 150,
//         change: 2.5,
//         changePercent: 1.7,
//         marketCap: "2.4T",
//       },
//       {
//         symbol: "MSFT",
//         companyName: "Microsoft Corp",
//         sector: "Technology",
//         price: 380,
//         change: 5,
//         changePercent: 1.3,
//         marketCap: "2.8T",
//       },
//     ].filter(
//       (stock) =>
//         stock.symbol.toUpperCase().includes(query.toUpperCase()) ||
//         stock.companyName.toUpperCase().includes(query.toUpperCase()),
//     );
//     res.json({ success: true, data: mockResults });
//   } catch (err) {
//     console.error("Error searching stocks:", err.message);
//     res.status(500).json({
//       success: false,
//       error: err.message || "Failed to search stocks",
//     });
//   }
// });

// app.get("/api/watchlist/bulk", async (req, res) => {
//   const symbols = req.query.symbols.split(",");
//   try {
//     const results = await Promise.all(
//       symbols.map(async (symbol) => {
//         const raw = await getStockWithCache(symbol);
//         const valuation = evaluateStock(raw);
//         return {
//           symbol: valuation.symbol,
//           companyName: valuation.companyName,
//           sector: valuation.sector,
//           price: valuation.price,
//           change: valuation.change,
//           changePercent: valuation.changePercent,
//           high52w: valuation.high52w,
//           low52w: valuation.low52w,
//           history: valuation.history,
//           pe: valuation.pe,
//           divYield: valuation.divYield,
//           marketCapFormatted: valuation.marketCapFormatted,
//           upside: valuation.upside,
//           overallScore: valuation.overallScore,
//           verdict: valuation.verdict,
//         };
//       }),
//     );
//     res.json({ success: true, data: results });
//   } catch (err) {
//     console.error("Error fetching watchlist:", err.message);
//     res.status(500).json({
//       success: false,
//       error: err.message || "Failed to fetch watchlist",
//     });
//   }
// });

// // Endpoint to list all available API endpoints
// app.get("/api/endpoints", (req, res) => {
//   const endpoints = [
//     {
//       method: "GET",
//       path: "/api/stock/:symbol",
//       description:
//         "Get full stock data (price, change, 52W range, chart history, PE, PB, EPS, dividend, beta, market cap, company name, sector, description)",
//       example: "/api/stock/AAPL",
//     },
//     {
//       method: "GET",
//       path: "/api/stocks",
//       description: "Get multiple stocks by symbols",
//       example: "/api/stocks?symbols=AAPL,MSFT,GOOGL",
//     },
//     {
//       method: "GET",
//       path: "/api/valuation/:symbol",
//       description:
//         "Get full valuation data (includes fairValue, upside %, verdict, verdictDescription, overallScore, and individual metric scores)",
//       example: "/api/valuation/AAPL",
//     },
//     {
//       method: "GET",
//       path: "/api/compare",
//       description:
//         "Compare multiple stocks side-by-side with isWinner flags per metric and recommendation",
//       example: "/api/compare?symbols=AAPL,MSFT,GOOGL",
//     },
//     {
//       method: "GET",
//       path: "/api/top-picks",
//       description:
//         "Get top undervalued picks - used for home screen and watchlist suggestions",
//       example: "/api/top-picks?limit=5",
//     },
//     {
//       method: "GET",
//       path: "/api/search",
//       description: "Search by ticker or company name fragment",
//       example: "/api/search?q=apple",
//     },
//     {
//       method: "GET",
//       path: "/api/watchlist/bulk",
//       description:
//         "Bulk watchlist refresh - fetch all saved tickers in one request with price, verdict, and sparkline history",
//       example: "/api/watchlist/bulk?symbols=AAPL,MSFT,GOOGL",
//     },
//     {
//       method: "GET",
//       path: "/api/endpoints",
//       description: "List all available API endpoints",
//       example: "/api/endpoints",
//     },
//   ];
//   res.json({ success: true, data: endpoints });
// });

// app.listen(PORT, () => {
//   console.log(`Server running on http://localhost:${PORT}`);
// });


import express from 'express';
import { fetchRawYahooData } from './services/stock.service.js';
import { mapStockData } from './utils/transform.js';
import cors from 'cors'

const app = express();

app.use(cors({
  origin: 'http://localhost:4200'
}))

app.get('/api/stock/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;

    console.log(`[API] Fetching ${symbol}`);

    const raw = await fetchRawYahooData(symbol);

    if (!raw || !raw.summary) {
      return res.status(404).json({ error: `No data found for ${symbol}` });
    }

    const mapped = mapStockData(symbol, raw);

    res.json(mapped);

  } catch (err) {
    console.error('[API ERROR]', err);
    res.status(500).json({ error: 'Failed to fetch stock data' });
  }
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});