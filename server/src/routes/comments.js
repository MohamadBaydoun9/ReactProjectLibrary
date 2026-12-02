const express = require("express");
const { pool } = require("../db");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

const COMMENT_SELECT = `
  SELECT c.id, c.book_id, c.user_id, c.text, DATE(c.created_at) AS date,
         u.name AS user_name, b.title AS book_title
  FROM comments c
  JOIN users u ON u.id = c.user_id
  JOIN books b ON b.id = c.book_id`;

const toComment = (r) => ({
  id: r.id,
  bookId: r.book_id,
  bookTitle: r.book_title,
  userId: r.user_id,
  user: r.user_name,
  text: r.text,
  date: r.date,
});

// READ - GET /api/comments/mine  (the logged-in user's comments)
router.get("/mine", async (req, res) => {
  const [rows] = await pool.query(`${COMMENT_SELECT} WHERE c.user_id = ? ORDER BY c.created_at DESC, c.id DESC`, [req.user.id]);
  res.json(rows.map(toComment));
});

// READ - GET /api/comments  (admin: every comment, for moderation)
router.get("/", requireRole("admin"), async (req, res) => {
  const [rows] = await pool.query(`${COMMENT_SELECT} ORDER BY c.created_at DESC, c.id DESC`);
  res.json(rows.map(toComment));
});

// CREATE - POST /api/comments  { bookId, text }
router.post("/", async (req, res) => {
  const { bookId, text } = req.body || {};
  if (!bookId || !text?.trim()) return res.status(400).json({ message: "Comment text is required." });
  const [books] = await pool.query("SELECT id FROM books WHERE id = ?", [bookId]);
  if (books.length === 0) return res.status(404).json({ message: "Book not found." });

  const [result] = await pool.query("INSERT INTO comments (book_id, user_id, text) VALUES (?, ?, ?)", [bookId, req.user.id, text.trim()]);
  const [rows] = await pool.query(`${COMMENT_SELECT} WHERE c.id = ?`, [result.insertId]);
  res.status(201).json(toComment(rows[0]));
});

// Only the comment's writer or an admin may change it
async function loadOwnComment(req, res) {
  const [rows] = await pool.query("SELECT * FROM comments WHERE id = ?", [req.params.id]);
  if (rows.length === 0) {
    res.status(404).json({ message: "Comment not found." });
    return null;
  }
  if (req.user.role !== "admin" && rows[0].user_id !== req.user.id) {
    res.status(403).json({ message: "You can only change your own comments." });
    return null;
  }
  return rows[0];
}

// UPDATE - PUT /api/comments/:id  { text }
router.put("/:id", async (req, res) => {
  const text = req.body?.text?.trim();
  if (!text) return res.status(400).json({ message: "Comment text is required." });
  if (!(await loadOwnComment(req, res))) return;
  await pool.query("UPDATE comments SET text = ? WHERE id = ?", [text, req.params.id]);
  const [rows] = await pool.query(`${COMMENT_SELECT} WHERE c.id = ?`, [req.params.id]);
  res.json(toComment(rows[0]));
});

// DELETE - DELETE /api/comments/:id
router.delete("/:id", async (req, res) => {
  if (!(await loadOwnComment(req, res))) return;
  await pool.query("DELETE FROM comments WHERE id = ?", [req.params.id]);
  res.json({ message: "Comment deleted." });
});

module.exports = router;
