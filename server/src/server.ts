import express from "express";
import cors from "cors";
import "dotenv/config";
import { prisma } from "./lib/prisma.js";
import noteRoutes from "./routes/note.routes.js";
import boardRoutes from "./routes/board.routes.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: "http://localhost:5173",
}));

app.use(express.json());
app.use("/api",noteRoutes);
app.use("/api",boardRoutes);

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Flynk backend is running!",
    });
});

app.get("/api/health/db", async (req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;

        res.status(200).json({
            success: true,
            message: "Database connected successfully!",
        });
    } catch (error) {
        console.error("Database connection failed:", error);

        res.status(500).json({
            success: false,
            message: "Database connection failed!",
        });
    }
});


app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
