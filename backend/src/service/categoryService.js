import {
  findCategoriesRepo,
  findCategoryByNameRepo,
  createCategoryRepo,
} from '../repository/categoryRepository.js';

export const getCategoriesService = async () => {
  return await findCategoriesRepo();
};

export const createCategoryService = async ({ name }) => {
  if (!name) {
    throw new Error('Nama kategori wajib diisi.');
  }

  const existing = await findCategoryByNameRepo(name);
  if (existing) {
    throw new Error('Kategori sudah ada.');
  }

  return await createCategoryRepo({ name });
};