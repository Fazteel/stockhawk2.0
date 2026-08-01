import prisma from '../config/db.js';

export const findProductsRepo = async ({ search, categoryId, isActive }) => {
  const where = {};
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { sku: { contains: search } },
    ];
  }
  if (categoryId) {
    where.categoryId = parseInt(categoryId);
  }
  if (isActive !== undefined && isActive !== '') {
    where.isActive = isActive === 'true';
  }

  return await prisma.product.findMany({
    where,
    include: {
      category: true,
      unit: true,
      stocks: {
        include: {
          warehouse: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const findProductByIdRepo = async (id) => {
  return await prisma.product.findUnique({
    where: { id: parseInt(id) },
    include: {
      category: true,
      unit: true,
      stocks: {
        include: { warehouse: true },
      },
    },
  });
};

export const findProductBySkuRepo = async (sku) => {
  return await prisma.product.findUnique({ where: { sku } });
};

export const createProductRepo = async (data) => {
  return await prisma.product.create({
    data,
    include: { category: true, unit: true },
  });
};

export const updateProductRepo = async (id, data) => {
  return await prisma.product.update({
    where: { id: parseInt(id) },
    data,
    include: { category: true, unit: true },
  });
};

export const deleteProductRepo = async (id) => {
  return await prisma.product.delete({ where: { id: parseInt(id) } });
};

export const getProductTxCountRepo = async (productId) => {
  return await prisma.transactionItem.count({
    where: { productId: parseInt(productId) },
  });
};
