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

const frontendDist = path.join(__dirname, "../frontend/dist");

app.use(express.static(frontendDist));

app.get("*", (req, res, next) => {
  // If the request isn't intended for an API route, serve the React frontend index.html
  if (req.originalUrl.startsWith("/api")) {
    return next();
  }
  res.sendFile(path.resolve(frontendDist, "index.html"));
});

app.use(notFound);
app.use(errorHandler);

module.exports = app;

