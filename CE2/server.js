require("dotenv").config();

const http = require("http");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const { connectDB } = require("./config/db");
const { AppError, errorHandler } = require("./middleware/errorHandler");

const app = express();

// Middleware
app.use(helmet());                         // security headers on every reply
// only our own pages may call the API from a browser
const allowedOrigins = [
  "http://localhost:5173", "http://127.0.0.1:5173",   // React (Vite)
  "http://localhost:5500", "http://127.0.0.1:5500"    // old frontend, remove in Stage 4
];
try {
  allowedOrigins.push(new URL(process.env.FRONTEND_URL).origin);   // e.g. https://exammatrix.onrender.com
} catch (e) {
  console.warn("FRONTEND_URL is missing or not a full URL, so only localhost pages can call the API");
}

app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({ limit: "100kb" })); // refuse huge request bodies

// Health check
app.get("/api/health", (req, res) => {
  res.json({ data: "ok" });
});

// Routes
app.use("/api/universities", require("./routes/universities"));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/halls", require("./routes/halls"));
app.use("/api/exams/:examId/duties", require("./routes/duties"));
app.use("/api/exams/:examId/hall", require("./routes/hallDuty"));
app.use("/api/exams", require("./routes/exams"));



app.use("/api/invigilators", require("./routes/invigilators"));
app.use("/api/uploads", require("./routes/uploads"));
app.use("/api/reports", require("./routes/reports"));
app.use("/api/public", require("./routes/public"));


// Unknown API routes
app.use("/api", (req, res, next) => {
  next(new AppError(404, "Route not found"));
});


// Error handler (must stay last)
app.use(errorHandler);

const PORT = process.env.PORT || 5001;     // 5000 is taken by AirPlay on Mac
const server = http.createServer(app);

connectDB()
  .then(() => {
    require("./utils/events").startActivityLog();   // writes backend/logs/activity.log
    server.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("DB connection failed:", err.message);
    process.exit(1);
  });

module.exports = app;