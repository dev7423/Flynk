import { prisma } from "../lib/prisma.js";

export const getDefaultBoardService = async () => {
    // Find existing board
    let board = await prisma.board.findFirst();

    // Create board if it doesn't exist
    if (!board) {
        board = await prisma.board.create({
            data: {
                name: "My First Board",
            },
        });
    }

    return board;
};