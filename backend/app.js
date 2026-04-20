const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const authRoutes = require("./routes/authRoutes");
const skillRoutes = require("./routes/skillRoutes");
const studentRoutes = require("./routes/studentRoutes");
const facultyRoutes = require("./routes/facultyRoutes");
const adminRoutes = require("./routes/adminRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const path = require("path");

const app = express();

// CORS: treat "*" as wildcard origin; otherwise accept a comma-separated list.
const corsOrigin = process.env.CORS_ORIGIN;
const corsOptions =
  !corsOrigin || corsOrigin.trim() === "*"
    ? { origin: "*", credentials: false }
    : {
        origin: corsOrigin
          .split(",")
          .map((o) => o.trim())
          .filter(Boolean),
        credentials: false,
      };

app.use(cors(corsOptions));
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/faculty", facultyRoutes);
app.use("/api/admin", adminRoutes);

// --- Serve Frontend in Production ---
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));

  app.get("*", (req, res) => {
    res.sendFile(path.resolve(__dirname, "../frontend", "dist", "index.html"));
  });
} else {
  // Only apply typical 404 behavior for APIs outside of production (since frontend router handles remaining routes in prod)
  app.use(notFound);
}

app.use(errorHandler);

module.exports = app;

