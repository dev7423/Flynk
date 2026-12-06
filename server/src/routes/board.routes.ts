import { Router } from "express";
import { getDefaultBoard } from "../controllers/board.controller.js";

const router = Router();

router.get("/boards/default", getDefaultBoard);

export default router;