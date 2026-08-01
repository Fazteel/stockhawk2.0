import prisma from "../config/db.js";

export const findUserByUsername = async (username) => {
    return await prisma.user.findUnique({
        where: { username },
    });
};
