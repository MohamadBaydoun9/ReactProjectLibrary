// Creates the tables (db/schema.sql) and fills them with sample data.
// Run with: npm run seed      WARNING: this drops and recreates every table.
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env"), quiet: true });
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
const { connectionOptions } = require("../src/db");
const { books, authors } = require("./seedData");

// Demo accounts (documented in README.md)
const ADMIN = { name: "Library Admin", email: "admin@unilibrary.edu", password: "admin123" };
const STUDENT = { name: "Demo Student", email: "student@unilibrary.edu", password: "student123" };

async function main() {
  const opts = { ...connectionOptions(), multipleStatements: true };

  // Locally, create the database if it does not exist yet
  if (!opts.uri && opts.database) {
    const { database, ...serverOnly } = opts;
    const admin = await mysql.createConnection(serverOnly);
    await admin.query(`CREATE DATABASE IF NOT EXISTS \`${database}\``);
    await admin.end();
  }

  const db = await mysql.createConnection(opts);
  console.log("Creating tables...");
  await db.query(fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8"));

  console.log("Adding users...");
  const userIds = {};
  const addUser = async (name, email, password, role) => {
    const hash = await bcrypt.hash(password, 10);
    const [r] = await db.query("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)", [name, email, hash, role]);
    userIds[name] = r.insertId;
    return r.insertId;
  };
  await addUser(ADMIN.name, ADMIN.email, ADMIN.password, "admin");
  const studentId = await addUser(STUDENT.name, STUDENT.email, STUDENT.password, "student");

  // the people who wrote the sample comments become student accounts too
  const commenters = [...new Set(books.flatMap((b) => (b.comments || []).map((c) => c.user)))];
  for (const name of commenters) {
    const email = name.toLowerCase().replace(/[^a-z]+/g, ".").replace(/\.+$/, "") + "@unilibrary.edu";
    await addUser(name, email, STUDENT.password, "student");
  }

  console.log("Adding authors...");
  const authorIds = {};
  for (const a of authors) {
    const [r] = await db.query("INSERT INTO authors (name, genre, total_books, image, bio) VALUES (?, ?, ?, ?, ?)", [a.name, a.genre, a.totalBooks, a.image, a.bio]);
    authorIds[a.id] = r.insertId;
  }

  console.log("Adding books and comments...");
  const bookIds = {};
  for (const b of books) {
    const [r] = await db.query(
      `INSERT INTO books (title, author_id, genre, rating, pages, published_year, cover_image, description, available_copies)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [b.title, authorIds[b.authorId], b.genre, b.rating, b.pages, b.publishedYear, b.coverImage, b.description, b.availableCopies]
    );
    bookIds[b.id] = r.insertId;
    for (const c of b.comments || []) {
      await db.query("INSERT INTO comments (book_id, user_id, text, created_at) VALUES (?, ?, ?, ?)", [r.insertId, userIds[c.user], c.text, `${c.date} 10:00:00`]);
    }
  }

  console.log("Adding sample reservations...");
  const addDays = (n) => new Date(Date.now() + n * 86400000).toISOString().split("T")[0];
  const sample = [
    { book: 1, from: -3, to: 11, status: "Active" },
    { book: 4, from: -20, to: -6, status: "Returned" },
  ];
  for (const s of sample) {
    await db.query("INSERT INTO reservations (user_id, book_id, reserve_date, return_date, status) VALUES (?, ?, ?, ?, ?)", [studentId, bookIds[s.book], addDays(s.from), addDays(s.to), s.status]);
    if (s.status === "Active") {
      await db.query("UPDATE books SET available_copies = available_copies - 1 WHERE id = ?", [bookIds[s.book]]);
    }
  }

  await db.end();
  console.log("Done. Admin login: %s / %s", ADMIN.email, ADMIN.password);
  console.log("      Student login: %s / %s", STUDENT.email, STUDENT.password);
}

main().catch((err) => {
  console.error("Seeding failed:", err.message);
  process.exit(1);
});
