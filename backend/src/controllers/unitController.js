import { getUnitsService, createUnitService } from '../service/unitService.js';

export const getUnits = async (req, res) => {
  try {
    const units = await getUnitsService();
    res.json(units);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil data satuan.', error: error.message });
  }
};

export const createUnit = async (req, res) => {
  try {
    const { name } = req.body;
    const unit = await createUnitService({ name });
    res.status(201).json(unit);
  } catch (error) {
    res.status(400).json({ message: error.message || 'Gagal membuat satuan.' });
  }
};
