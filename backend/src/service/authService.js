import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { findUserByUsername } from '../repository/authRepository.js';

export const loginService = async ({ username, password }) => {
    const user = await findUserByUsername(username);

    if (!user) {
        throw new Error('Username tidak terdaftar.');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        throw new Error('Password salah.');
    }

    const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        process.env.JWT_SECRET || 'super-secret-inventory-jwt-key-2026',
        { expiresIn: '1d' }
    );

    return {
        token, user: {
            id: user.id,
            username: user.username,
            name: user.name,
            role: user.role,
        }
    };
};