import prisma from '../config/db.js';

export const getDashboardRawStatsRepo = async () => {
  const totalBarang = await prisma.product.count({
    where: { isActive: true },
  });

  const totalGudang = await prisma.warehouse.count({
    where: { isActive: true },
  });

  const totalPelanggan = await prisma.customer.count();

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const todaySales = await prisma.transaction.findMany({
    where: {
      type: 'SALE',
      status: { in: ['PROCESSING', 'SHIPPED', 'COMPLETED'] },
      date: {
        gte: todayStart,
        lte: todayEnd,
      },
    },
  });

  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: {
      category: true,
      unit: true,
      stocks: {
        include: { warehouse: true },
      },
    },
  });

  const recentTransactions = await prisma.transaction.findMany({
    take: 4,
    orderBy: { createdAt: 'desc' },
    include: {
      customer: { select: { name: true } },
      sourceWarehouse: { select: { name: true } },
      destinationWarehouse: { select: { name: true } },
      user: { select: { name: true } },
    },
  });

  return {
    totalBarang,
    totalGudang,
    totalPelanggan,
    todaySales,
    products,
    recentTransactions,
  };
};
