import {
  findUnitsRepo,
  findUnitByNameRepo,
  createUnitRepo,
} from '../repository/unitRepository.js';

export const getUnitsService = async () => {
  return await findUnitsRepo();
};

export const createUnitService = async ({ name }) => {
  if (!name) {
    throw new Error('Nama satuan wajib diisi.');
  }

  const existing = await findUnitByNameRepo(name);
  if (existing) {
    throw new Error('Satuan sudah ada.');
  }

  return await createUnitRepo({ name });
};
