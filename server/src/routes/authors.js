const express = require("express");
const { pool } = require("../db");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

const toAuthor = (r) => ({
  id: r.id,
  name: r.name,
  genre: r.genre,
  totalBooks: r.total_books,
  image: r.image,
  bio: r.bio,
});

function readAuthorBody(body = {}) {
  const author = {
    name: body.name?.trim(),
    genre: body.genre?.trim() || null,
    total_books: Number(body.totalBooks) || 0,
    image: body.image?.trim() || null,
    bio: body.bio?.trim() || null,
  };
  if (!author.name) return { error: "Author name is required." };
  return { author };
}

// READ - GET /api/authors  (public)
router.get("/", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM authors ORDER BY id");
  res.json(rows.map(toAuthor));
});

// READ - GET /api/authors/:id  (public)
router.get("/:id", async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM authors WHERE id = ?", [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ message: "Author not found." });
  res.json(toAuthor(rows[0]));
});

// CREATE - POST /api/authors  (admin)
router.post("/", requireAuth, requireRole("admin"), async (req, res) => {
  const { author, error } = readAuthorBody(req.body);
  if (error) return res.status(400).json({ message: error });
  const [result] = await pool.query("INSERT INTO authors SET ?", [author]);
  res.status(201).json(toAuthor({ id: result.insertId, ...author }));
});

// UPDATE - PUT /api/authors/:id  (admin)
router.put("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const { author, error } = readAuthorBody(req.body);
  if (error) return res.status(400).json({ message: error });
  const [result] = await pool.query("UPDATE authors SET ? WHERE id = ?", [author, req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ message: "Author not found." });
  res.json(toAuthor({ id: Number(req.params.id), ...author }));
});

// DELETE - DELETE /api/authors/:id  (admin) - also deletes the author's books (ON DELETE CASCADE)
router.delete("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const [result] = await pool.query("DELETE FROM authors WHERE id = ?", [req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ message: "Author not found." });
  res.json({ message: "Author deleted." });
});

module.exports = router;
