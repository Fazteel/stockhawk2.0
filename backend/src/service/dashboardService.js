import { getDashboardRawStatsRepo } from '../repository/dashboardRepository.js';

export const getDashboardStatsService = async () => {
  const {
    totalBarang,
    totalGudang,
    totalPelanggan,
    todaySales,
    products,
    recentTransactions,
  } = await getDashboardRawStatsRepo();

  const totalPenjualanHariIniCount = todaySales.length;
  const totalPenjualanHariIniNominal = todaySales.reduce(
    (acc, curr) => acc + parseFloat(curr.totalAmount),
    0
  );

  const productsWithStock = products.map((p) => {
    const totalStock = p.stocks.reduce((acc, curr) => acc + curr.quantity, 0);
    return {
      id: p.id,
      sku: p.sku,
      name: p.name,
      category: p.category.name,
      unit: p.unit.name,
      minStock: p.minStock,
      totalStock,
      isLowStock: totalStock <= p.minStock,
      stocks: p.stocks.map((s) => ({
        warehouseName: s.warehouse.name,
        quantity: s.quantity,
      })),
    };
  });

  const barangStokTerendah = productsWithStock
    .filter((p) => p.isLowStock || p.totalStock < 10)
    .sort((a, b) => a.totalStock - b.totalStock)
    .slice(0, 10);

  return {
    totalBarang,
    totalGudang,
    totalPelanggan,
    penjualanHariIni: {
      count: totalPenjualanHariIniCount,
      totalAmount: totalPenjualanHariIniNominal,
    },
    barangStokTerendah,
    recentTransactions,
  };
};
