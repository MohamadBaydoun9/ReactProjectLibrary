const express = require("express");
const { pool } = require("../db");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

const BOOK_SELECT = `
  SELECT b.*, a.name AS author_name
  FROM books b
  JOIN authors a ON a.id = b.author_id`;

// DB row -> the shape the React app uses
const toBook = (r) => ({
  id: r.id,
  title: r.title,
  authorId: r.author_id,
  authorName: r.author_name,
  genre: r.genre,
  rating: Number(r.rating),
  pages: r.pages,
  publishedYear: r.published_year,
  coverImage: r.cover_image,
  description: r.description,
  availableCopies: r.available_copies,
});

function readBookBody(body = {}) {
  const book = {
    title: body.title?.trim(),
    author_id: Number(body.authorId),
    genre: body.genre?.trim() || null,
    rating: Number(body.rating) || 0,
    pages: body.pages ? Number(body.pages) : null,
    published_year: body.publishedYear ? Number(body.publishedYear) : null,
    cover_image: body.coverImage?.trim() || null,
    description: body.description?.trim() || null,
    available_copies: Number(body.availableCopies ?? 1),
  };
  if (!book.title || !book.author_id) return { error: "Title and author are required." };
  if (book.rating < 0 || book.rating > 5) return { error: "Rating must be between 0 and 5." };
  if (book.available_copies < 0) return { error: "Available copies cannot be negative." };
  return { book };
}

// READ - GET /api/books?search=  (public)
router.get("/", async (req, res) => {
  const search = (req.query.search || "").trim();
  const [rows] = search
    ? await pool.query(`${BOOK_SELECT} WHERE b.title LIKE ? OR a.name LIKE ? ORDER BY b.id`, [`%${search}%`, `%${search}%`])
    : await pool.query(`${BOOK_SELECT} ORDER BY b.id`);
  res.json(rows.map(toBook));
});

// READ - GET /api/books/:id  (public, includes comments)
router.get("/:id", async (req, res) => {
  const [rows] = await pool.query(`${BOOK_SELECT} WHERE b.id = ?`, [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ message: "Book not found." });

  const [comments] = await pool.query(
    `SELECT c.id, c.text, c.user_id, DATE(c.created_at) AS date, u.name AS user
     FROM comments c JOIN users u ON u.id = c.user_id
     WHERE c.book_id = ? ORDER BY c.created_at ASC, c.id ASC`,
    [req.params.id]
  );
  res.json({
    ...toBook(rows[0]),
    comments: comments.map((c) => ({ id: c.id, user: c.user, userId: c.user_id, text: c.text, date: c.date })),
  });
});

// CREATE - POST /api/books  (admin)
router.post("/", requireAuth, requireRole("admin"), async (req, res) => {
  const { book, error } = readBookBody(req.body);
  if (error) return res.status(400).json({ message: error });
  const [result] = await pool.query("INSERT INTO books SET ?", [book]);
  const [rows] = await pool.query(`${BOOK_SELECT} WHERE b.id = ?`, [result.insertId]);
  res.status(201).json(toBook(rows[0]));
});

// UPDATE - PUT /api/books/:id  (admin)
router.put("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const { book, error } = readBookBody(req.body);
  if (error) return res.status(400).json({ message: error });
  const [result] = await pool.query("UPDATE books SET ? WHERE id = ?", [book, req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ message: "Book not found." });
  const [rows] = await pool.query(`${BOOK_SELECT} WHERE b.id = ?`, [req.params.id]);
  res.json(toBook(rows[0]));
});

// DELETE - DELETE /api/books/:id  (admin)
router.delete("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const [result] = await pool.query("DELETE FROM books WHERE id = ?", [req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ message: "Book not found." });
  res.json({ message: "Book deleted." });
});

module.exports = router;
