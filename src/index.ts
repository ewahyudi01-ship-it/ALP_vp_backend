import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import path from "path";
import courseRoutes from "./routes/courseRoutes";
import authRoutes from "./routes/AuthRoutes";
import topicRoutes from "./routes/topicRoutes";
import pageRoutes from "./routes/pageRoutes";
import feedbackRoutes from "./routes/feedbackRoutes";
import userRoutes from "./routes/userRoutes";
import enrollmentRoutes from "./routes/enrollmentRoutes";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// ---- Middleware ----
app.use(express.json());

// Middleware tambahan
app.use((req: Request, res: Response, next: NextFunction) => {
  next();
});

// ---- Static files ----
// Mengakses foto melalui /uploads/nama-file.jpg
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

// ---- Main route ----
app.get("/", (req: Request, res: Response) => {
  res.json({ message: "Server ALP jalan" });
});

// ---- API Routes ----
app.use("/courses", courseRoutes);
app.use("/auth", authRoutes);
app.use("/topics", topicRoutes);
app.use("/pages", pageRoutes);
app.use("/feedbacks", feedbackRoutes);
app.use("/users", userRoutes);
app.use("/enrollments", enrollmentRoutes);

// ---- Start server ----
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server jalan di http://localhost:${PORT}`);
});
