import {
  getCategoriesService,
  createCategoryService,
} from '../service/categoryService.js';

export const getCategories = async (req, res) => {
  try {
    const categories = await getCategoriesService();
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil data kategori.', error: error.message });
  }
};

export const createCategory = async (req, res) => {
  try {
    const { name } = req.body;
    const category = await createCategoryService({ name });
    res.status(201).json(category);
  } catch (error) {
    res.status(400).json({ message: error.message || 'Gagal membuat kategori.' });
  }
};
