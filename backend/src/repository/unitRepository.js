import prisma from '../config/db.js';

export const findUnitsRepo = async () => {
  return await prisma.unit.findMany({ orderBy: { name: 'asc' } });
};

export const findUnitByNameRepo = async (name) => {
  return await prisma.unit.findUnique({ where: { name } });
};

export const createUnitRepo = async (data) => {
  return await prisma.unit.create({ data });
};
