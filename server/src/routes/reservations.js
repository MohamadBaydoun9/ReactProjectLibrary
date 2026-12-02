const express = require("express");
const { pool } = require("../db");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

const RES_SELECT = `
  SELECT r.*, b.title AS book_title, b.cover_image AS book_cover, u.name AS user_name, u.email AS user_email
  FROM reservations r
  JOIN books b ON b.id = r.book_id
  JOIN users u ON u.id = r.user_id`;

const toReservation = (r) => ({
  id: r.id,
  bookId: r.book_id,
  bookTitle: r.book_title,
  bookCover: r.book_cover,
  userId: r.user_id,
  userName: r.user_name,
  userEmail: r.user_email,
  reserveDate: r.reserve_date,
  returnDate: r.return_date,
  status: r.status,
});

const today = () => new Date().toISOString().split("T")[0];

// READ - GET /api/reservations  (students see their own, admins see everyone's)
router.get("/", async (req, res) => {
  const [rows] = req.user.role === "admin"
    ? await pool.query(`${RES_SELECT} ORDER BY r.reserve_date DESC, r.id DESC`)
    : await pool.query(`${RES_SELECT} WHERE r.user_id = ? ORDER BY r.reserve_date DESC, r.id DESC`, [req.user.id]);
  res.json(rows.map(toReservation));
});

// CREATE - POST /api/reservations  { bookId, returnDate }
// Runs in a transaction so two students cannot take the last copy at the same time.
router.post("/", async (req, res) => {
  const { bookId, returnDate } = req.body || {};
  if (!bookId || !returnDate) return res.status(400).json({ message: "Book and return date are required." });
  if (returnDate < today()) return res.status(400).json({ message: "Return date cannot be in the past." });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [books] = await conn.query("SELECT available_copies FROM books WHERE id = ? FOR UPDATE", [bookId]);
    if (books.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: "Book not found." });
    }
    if (books[0].available_copies < 1) {
      await conn.rollback();
      return res.status(409).json({ message: "No copies of this book are available right now." });
    }
    const [result] = await conn.query(
      "INSERT INTO reservations (user_id, book_id, reserve_date, return_date, status) VALUES (?, ?, ?, ?, 'Active')",
      [req.user.id, bookId, today(), returnDate]
    );
    await conn.query("UPDATE books SET available_copies = available_copies - 1 WHERE id = ?", [bookId]);
    await conn.commit();

    const [rows] = await pool.query(`${RES_SELECT} WHERE r.id = ?`, [result.insertId]);
    res.status(201).json(toReservation(rows[0]));
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

// UPDATE - PATCH /api/reservations/:id/return  (admin marks a book as returned)
router.patch("/:id/return", requireRole("admin"), async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query("SELECT * FROM reservations WHERE id = ? FOR UPDATE", [req.params.id]);
    if (rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: "Reservation not found." });
    }
    if (rows[0].status === "Active") {
      await conn.query("UPDATE reservations SET status = 'Returned' WHERE id = ?", [req.params.id]);
      await conn.query("UPDATE books SET available_copies = available_copies + 1 WHERE id = ?", [rows[0].book_id]);
    }
    await conn.commit();
    const [updated] = await pool.query(`${RES_SELECT} WHERE r.id = ?`, [req.params.id]);
    res.json(toReservation(updated[0]));
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

// DELETE - DELETE /api/reservations/:id  (owner cancels, or admin removes)
router.delete("/:id", async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query("SELECT * FROM reservations WHERE id = ? FOR UPDATE", [req.params.id]);
    const reservation = rows[0];
    if (!reservation) {
      await conn.rollback();
      return res.status(404).json({ message: "Reservation not found." });
    }
    if (req.user.role !== "admin" && reservation.user_id !== req.user.id) {
      await conn.rollback();
      return res.status(403).json({ message: "You can only cancel your own reservations." });
    }
    await conn.query("DELETE FROM reservations WHERE id = ?", [req.params.id]);
    if (reservation.status === "Active") {
      await conn.query("UPDATE books SET available_copies = available_copies + 1 WHERE id = ?", [reservation.book_id]);
    }
    await conn.commit();
    res.json({ message: "Reservation cancelled." });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

module.exports = router;
