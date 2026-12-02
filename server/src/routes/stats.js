const express = require("express");
const { pool } = require("../db");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

// GET /api/stats  (admin dashboard overview)
router.get("/", requireAuth, requireRole("admin"), async (req, res) => {
  const [[counts]] = await pool.query(`
    SELECT
      (SELECT COUNT(*) FROM books)                                AS books,
      (SELECT COUNT(*) FROM authors)                              AS authors,
      (SELECT COUNT(*) FROM users WHERE role = 'student')         AS students,
      (SELECT COUNT(*) FROM reservations WHERE status = 'Active') AS activeReservations,
      (SELECT COUNT(*) FROM comments)                             AS comments`);

  const [popular] = await pool.query(`
    SELECT b.id, b.title, COUNT(r.id) AS reservations
    FROM books b LEFT JOIN reservations r ON r.book_id = b.id
    GROUP BY b.id, b.title
    ORDER BY reservations DESC, b.title
    LIMIT 5`);

  const [byGenre] = await pool.query(`
    SELECT COALESCE(genre, 'Other') AS genre, COUNT(*) AS books
    FROM books GROUP BY genre ORDER BY books DESC`);

  res.json({
    counts: Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, Number(v)])),
    popularBooks: popular.map((p) => ({ ...p, reservations: Number(p.reservations) })),
    booksByGenre: byGenre.map((g) => ({ ...g, books: Number(g.books) })),
  });
});

module.exports = router;
