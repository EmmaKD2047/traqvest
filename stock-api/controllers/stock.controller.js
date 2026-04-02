// import { fetchStockData } from '../services/stock.service.js';

// export async function getStock(req, res) {
//   try {
//     const { symbol } = req.params;

//     const data = await fetchStockData(symbol);

//     res.json(data);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: 'Failed to fetch stock' });
//   }
// }

import {
  fetchRawYahooData,
  fetchProcessedStockData
} from '../services/stock.service.js';

// 🔥 RAW DATA (for debugging)
export async function getRawStockData(req, res) {
  try {
    const { symbol } = req.params;

    const data = await fetchRawYahooData(symbol);

    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch raw data' });
  }
}

// 🔥 CLEAN DATA (for your app)
export async function getStock(req, res) {
  try {
    const { symbol } = req.params;
    console.log(req)

    const data = await fetchProcessedStockData(symbol);

    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch stock data' });
  }
}