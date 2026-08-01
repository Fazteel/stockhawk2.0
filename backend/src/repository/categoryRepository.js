import prisma from '../config/db.js';

export const findCategoriesRepo = async () => {
  return await prisma.category.findMany({
    orderBy: { name: 'asc' },
  });
};

export const findCategoryByNameRepo = async (name) => {
  return await prisma.category.findUnique({ where: { name } });
};

export const createCategoryRepo = async (data) => {
  return await prisma.category.create({ data });
};
