import { loginService } from "../service/authService.js";

export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username dan password wajib diisi.' });
    }

    const result = await loginService({ username, password });

    return res.json({ message: "Login Berhasil", ...result });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(400).json({ message: error.message || 'Terjadi kesalahan pada server.' });
  }
};

export const me = async (req, res) => {
  try {
    return res.json({ user: req.user });
  } catch (error) {
    return res.status(500).json({ message: 'Gagal mengambil data user.', error: error.message });
  }
};
