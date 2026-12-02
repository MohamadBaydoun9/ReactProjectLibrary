const express = require("express");
const { pool } = require("../db");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth);

const toUser = (r) => ({
  id: r.id,
  name: r.name,
  email: r.email,
  role: r.role,
  createdAt: r.created_at,
  reservations: r.reservations !== undefined ? Number(r.reservations) : undefined,
});

// UPDATE - PUT /api/users/me  { name }  (any logged-in user edits their own profile)
router.put("/me", async (req, res) => {
  const name = req.body?.name?.trim();
  if (!name) return res.status(400).json({ message: "Name is required." });
  await pool.query("UPDATE users SET name = ? WHERE id = ?", [name, req.user.id]);
  const [rows] = await pool.query("SELECT * FROM users WHERE id = ?", [req.user.id]);
  res.json(toUser(rows[0]));
});

// Everything below is admin only
router.use(requireRole("admin"));

// READ - GET /api/users
router.get("/", async (req, res) => {
  const [rows] = await pool.query(`
    SELECT u.*, COUNT(r.id) AS reservations
    FROM users u LEFT JOIN reservations r ON r.user_id = u.id
    GROUP BY u.id ORDER BY u.id`);
  res.json(rows.map(toUser));
});

// UPDATE - PATCH /api/users/:id/role  { role }
router.patch("/:id/role", async (req, res) => {
  const { role } = req.body || {};
  if (!["student", "admin"].includes(role)) return res.status(400).json({ message: "Role must be student or admin." });
  if (Number(req.params.id) === req.user.id) return res.status(400).json({ message: "You cannot change your own role." });
  const [result] = await pool.query("UPDATE users SET role = ? WHERE id = ?", [role, req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ message: "User not found." });
  res.json({ message: "Role updated." });
});

// DELETE - DELETE /api/users/:id  (also removes their reservations and comments)
router.delete("/:id", async (req, res) => {
  if (Number(req.params.id) === req.user.id) return res.status(400).json({ message: "You cannot delete your own account." });
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    // give back copies held by the user's active reservations
    const [active] = await conn.query(
      "SELECT book_id FROM reservations WHERE user_id = ? AND status = 'Active'",
      [req.params.id]
    );
    for (const r of active) {
      await conn.query("UPDATE books SET available_copies = available_copies + 1 WHERE id = ?", [r.book_id]);
    }
    const [result] = await conn.query("DELETE FROM users WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) {
      await conn.rollback();
      return res.status(404).json({ message: "User not found." });
    }
    await conn.commit();
    res.json({ message: "User deleted." });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

module.exports = router;
