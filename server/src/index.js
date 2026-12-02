require("dotenv").config({ quiet: true });
const express = require("express");
const cors = require("cors");
const { pool } = require("./db");

const app = express();

// Allow the React app (GitHub Pages in production, localhost in development)
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((o) => o.trim());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.get("/api/health", async (req, res) => {
  await pool.query("SELECT 1");
  res.json({ status: "ok", database: "connected" });
});

app.use("/api/auth", require("./routes/auth"));
app.use("/api/books", require("./routes/books"));
app.use("/api/authors", require("./routes/authors"));
app.use("/api/reservations", require("./routes/reservations"));
app.use("/api/comments", require("./routes/comments"));
app.use("/api/users", require("./routes/users"));
app.use("/api/stats", require("./routes/stats"));

app.use((req, res) => res.status(404).json({ message: "Route not found." }));

// Any error thrown in a route ends up here (Express 5 forwards async errors)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server." });
});

if (process.env.NODE_ENV === "production" && !process.env.JWT_SECRET) {
  console.warn("WARNING: JWT_SECRET is not set. Set it in your hosting environment variables.");
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`UniLibrary API running on port ${PORT}`));
