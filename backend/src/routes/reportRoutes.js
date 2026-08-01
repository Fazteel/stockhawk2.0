import express from 'express';
import {
  getStockReport,
  getIncomingReport,
  getSalesReport,
  exportReportCSV,
} from '../controllers/reportController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/stok', verifyToken, getStockReport);
router.get('/masuk', verifyToken, getIncomingReport);
router.get('/penjualan', verifyToken, getSalesReport);
router.get('/export/:reportType', verifyToken, exportReportCSV);

export default router;
