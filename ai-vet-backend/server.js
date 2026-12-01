import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import petRoutes from "./routes/pets.js";
import appointmentRoutes from "./routes/appointments.js";
import recordRoutes from "./routes/records.js";
import aiRoutes from "./routes/ai.js";
import 'dotenv/config';

dotenv.config();
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => res.json({ message: "AI Vet API is running", status: "ok" }));
app.get("/api/health", (_req, res) => res.json({
  status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
}));

app.use("/api/auth", authRoutes);
app.use("/api/pets", petRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/records", recordRoutes);
app.use("/api/ai", aiRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Server error" });
});

const port = process.env.PORT || 5000;
try {
  if (process.env.MONGO_URI) {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
  } else {
    console.warn("MONGO_URI missing; database routes will not persist data.");
  }
} catch (error) {
  console.error("MongoDB connection failed:", error.message);
  process.exit(1);
}
app.listen(port, () => console.log(`AI Vet API listening on ${port}`));
