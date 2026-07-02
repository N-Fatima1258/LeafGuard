const dns = require("dns");
dns.setDefaultResultOrder("ipv4first");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");
const authRoutes = require("./routes/auth");
const blogRoutes = require("./routes/blogRoutes");
const expertRoutes = require("./routes/expertRoutes");
const consultationRoutes = require("./routes/consultationRoutes");
const adminRoutes = require("./routes/adminRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");
const scanRoutes = require("./routes/scanRoutes");
const weatherRoutes = require("./routes/weatherRoutes");
const treatmentRoutes = require("./routes/treatmentRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const { startWeatherAlertCron } = require("./jobs/weatherAlertjob"); // 🌦️ background weather alerts
require("./models/RejectedExpert");
const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

app.use("/uploads", express.static("uploads"));

app.use("/api/auth", authRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/experts", expertRoutes);
app.use("/api/consultations", consultationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/treatments", treatmentRoutes);
app.use("/api/scans", scanRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/predict", require("./routes/predict"));

app.get("/", (req, res) => res.send("LeafGuard Backend is running"));

connectDB();
startWeatherAlertCron(); //  start the background weather alert job

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
