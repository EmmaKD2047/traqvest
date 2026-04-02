import express from 'express';
import { getRawStockData, getStock } from '../controllers/stock.controller.js';

const router = express.Router();

// ✅ RAW DEBUG ENDPOINT
router.get('/debug/:symbol', getRawStockData);

// ✅ NORMAL TRANSFORMED ENDPOINT
router.get('/stock/:symbol', getStock);

export default router;