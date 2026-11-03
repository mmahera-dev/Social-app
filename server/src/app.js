import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import postRoutes from "./routes/posts.js";
import searchRoutes from "./routes/search.js";

const app = express();

app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_ORIGIN,
  credentials: true,
}));
app.use(express.json({ limit: "32kb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 }), authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/search", searchRoutes);

app.use((req, res) => res.status(404).json({ error: `No route for ${req.method} ${req.path}.` }));
app.use((error, _req, res, _next) => {
  if (error?.code === 11000) return res.status(409).json({ error: "That username or email is already in use." });
  if (error?.name === "ValidationError") return res.status(400).json({ error: error.message });
  if (error?.name === "CastError") return res.status(400).json({ error: "Invalid resource identifier." });
  console.error(error);
  res.status(500).json({ error: "Something went wrong. Please try again." });
});

export default app;
