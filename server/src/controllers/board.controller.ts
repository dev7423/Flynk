import type { Request, Response } from "express";
import { getDefaultBoardService } from "../services/board.service.js";

export const getDefaultBoard = async (
    req: Request,
    res: Response
) => {
    try {
        const board = await getDefaultBoardService();

        return res.status(200).json({
            success: true,
            board,
        });
    } catch (error) {
        console.error("Error fetching board:", error);

        return res.status(500).json({
            success: false,
            message: "Could not fetch board",
        });
    }
};