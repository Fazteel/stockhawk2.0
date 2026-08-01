import prisma from '../config/db.js';
import { convertToCSV } from '../utils/csvExporter.js';

export const getStockReport = async (req, res) => {
  try {
    const { warehouseId, categoryId, stockFilter, search } = req.query;

    const where = { isActive: true };
    if (categoryId) where.categoryId = parseInt(categoryId);
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { sku: { contains: search } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        category: true,
        unit: true,
        stocks: {
          include: { warehouse: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    let report = products.map((p) => {
      let filteredStocks = p.stocks;
      if (warehouseId) {
        filteredStocks = p.stocks.filter((s) => s.warehouseId === parseInt(warehouseId));
      }

      const totalStock = filteredStocks.reduce((acc, curr) => acc + curr.quantity, 0);
      const totalCostValue = totalStock * parseFloat(p.costPrice);
      const totalSellingValue = totalStock * parseFloat(p.sellingPrice);

      return {
        id: p.id,
        sku: p.sku,
        name: p.name,
        category: p.category.name,
        unit: p.unit.name,
        costPrice: parseFloat(p.costPrice),
        sellingPrice: parseFloat(p.sellingPrice),
        minStock: p.minStock,
        totalStock,
        totalCostValue,
        totalSellingValue,
        stocks: filteredStocks.map((s) => ({
          warehouseId: s.warehouseId,
          warehouseName: s.warehouse.name,
          quantity: s.quantity,
        })),
      };
    });

    if (stockFilter === 'low') {
      report = report.filter((item) => item.totalStock <= item.minStock && item.totalStock > 0);
    } else if (stockFilter === 'out') {
      report = report.filter((item) => item.totalStock <= 0);
    } else if (stockFilter === 'available') {
      report = report.filter((item) => item.totalStock > 0);
    }

    res.json(report);
  } catch (error) {
    res.status(500).json({ message: 'Gagal membuat laporan stok.', error: error.message });
  }
};

export const getIncomingReport = async (req, res) => {
  try {
    const { startDate, endDate, warehouseId, search } = req.query;

    const where = { type: 'IN' };
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.date.lte = end;
      }
    }

    if (warehouseId) {
      where.destinationWarehouseId = parseInt(warehouseId);
    }

    if (search) {
      where.OR = [
        { invoiceNumber: { contains: search } },
        { notes: { contains: search } },
      ];
    }

    const transactions = await prisma.transaction.findMany({
      where,
      include: {
        destinationWarehouse: true,
        user: { select: { name: true } },
        items: {
          include: {
            product: { include: { unit: true, category: true } },
          },
        },
      },
      orderBy: { date: 'desc' },
    });

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: 'Gagal membuat laporan barang masuk.', error: error.message });
  }
};

export const getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate, warehouseId, customerId, search } = req.query;

    const where = { type: 'SALE' };
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.date.lte = end;
      }
    }

    if (warehouseId) {
      where.sourceWarehouseId = parseInt(warehouseId);
    }

    if (customerId) {
      where.customerId = parseInt(customerId);
    }

    if (search) {
      where.OR = [
        { invoiceNumber: { contains: search } },
        { customer: { name: { contains: search } } },
        { notes: { contains: search } },
      ];
    }

    const transactions = await prisma.transaction.findMany({
      where,
      include: {
        sourceWarehouse: true,
        customer: true,
        user: { select: { name: true } },
        items: {
          include: {
            product: { include: { unit: true, category: true } },
          },
        },
      },
      orderBy: { date: 'desc' },
    });

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: 'Gagal membuat laporan penjualan.', error: error.message });
  }
};

export const exportReportCSV = async (req, res) => {
  try {
    const { reportType } = req.params;
    const { startDate, endDate, warehouseId, categoryId, stockFilter, search } = req.query;

    if (reportType === 'stok') {
      const where = { isActive: true };
      if (categoryId) where.categoryId = parseInt(categoryId);
      if (search) {
        where.OR = [{ name: { contains: search } }, { sku: { contains: search } }];
      }

      const products = await prisma.product.findMany({
        where,
        include: { category: true, unit: true, stocks: { include: { warehouse: true } } },
        orderBy: { name: 'asc' },
      });

      let items = products.map((p) => {
        let filteredStocks = p.stocks;
        if (warehouseId) {
          filteredStocks = p.stocks.filter((s) => s.warehouseId === parseInt(warehouseId));
        }
        const totalStock = filteredStocks.reduce((acc, curr) => acc + curr.quantity, 0);
        return {
          sku: p.sku,
          name: p.name,
          category: p.category.name,
          unit: p.unit.name,
          costPrice: p.costPrice,
          sellingPrice: p.sellingPrice,
          minStock: p.minStock,
          totalStock,
          totalCostValue: totalStock * parseFloat(p.costPrice),
          totalSellingValue: totalStock * parseFloat(p.sellingPrice),
        };
      });

      if (stockFilter === 'low') items = items.filter((i) => i.totalStock <= i.minStock && i.totalStock > 0);
      else if (stockFilter === 'out') items = items.filter((i) => i.totalStock <= 0);

      const headers = ['SKU', 'Nama Barang', 'Kategori', 'Satuan', 'Harga Pokok (Rp)', 'Harga Jual (Rp)', 'Min. Stok', 'Total Stok', 'Nilai Aset Pokok (Rp)', 'Nilai Aset Jual (Rp)'];
      const dataRows = items.map((i) => [
        i.sku,
        i.name,
        i.category,
        i.unit,
        i.costPrice,
        i.sellingPrice,
        i.minStock,
        i.totalStock,
        i.totalCostValue,
        i.totalSellingValue,
      ]);

      const csvContent = convertToCSV(headers, dataRows);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename=Laporan_Stok_Barang.csv');
      return res.send(csvContent);
    }

    if (reportType === 'masuk' || reportType === 'penjualan') {
      const isSale = reportType === 'penjualan';
      const where = { type: isSale ? 'SALE' : 'IN' };

      if (startDate || endDate) {
        where.date = {};
        if (startDate) where.date.gte = new Date(startDate);
        if (endDate) {
          const end = new Date(endDate);
          end.setHours(23, 59, 59, 999);
          where.date.lte = end;
        }
      }

      if (warehouseId) {
        if (isSale) where.sourceWarehouseId = parseInt(warehouseId);
        else where.destinationWarehouseId = parseInt(warehouseId);
      }

      const transactions = await prisma.transaction.findMany({
        where,
        include: {
          sourceWarehouse: true,
          destinationWarehouse: true,
          customer: true,
          user: { select: { name: true } },
          items: { include: { product: true } },
        },
        orderBy: { date: 'desc' },
      });

      const headers = [
        'No. Invoice',
        'Tanggal',
        'Status',
        isSale ? 'Gudang Asal' : 'Gudang Tujuan',
        isSale ? 'Pelanggan' : 'Operator',
        'Item Barang',
        'Total Qty',
        'Total Nominal (Rp)',
        'Catatan',
      ];

      const dataRows = transactions.map((t) => {
        const itemSummary = t.items.map((i) => `${i.product.name} (${i.quantity} x Rp ${i.price})`).join('; ');
        const totalQty = t.items.reduce((acc, curr) => acc + curr.quantity, 0);
        return [
          t.invoiceNumber,
          new Date(t.date).toLocaleDateString('id-ID'),
          t.status === 'COMPLETED' ? 'Selesai' : 'Dibatalkan',
          isSale ? (t.sourceWarehouse?.name || '-') : (t.destinationWarehouse?.name || '-'),
          isSale ? (t.customer?.name || 'Umum') : (t.user?.name || '-'),
          itemSummary,
          totalQty,
          t.totalAmount,
          t.notes || '-',
        ];
      });

      const csvContent = convertToCSV(headers, dataRows);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename=Laporan_${isSale ? 'Penjualan' : 'Barang_Masuk'}.csv`);
      return res.send(csvContent);
    }

    return res.status(400).json({ message: 'Tipe laporan tidak valid.' });
  } catch (error) {
    console.error('Export CSV error:', error);
    res.status(500).json({ message: 'Gagal mengeksport data CSV.', error: error.message });
  }
};
