// End-to-end check of the running API: auth, CRUD and role checks.
// Usage: npm run smoke   (API_URL defaults to http://localhost:5000)
// Run it on a freshly seeded database: it adds and then deletes its own test data.
const API = (process.env.API_URL || "http://localhost:5000") + "/api";
let passed = 0;
let failed = 0;

async function call(method, path, { token, body } = {}) {
  const res = await fetch(API + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

function check(name, condition, detail = "") {
  if (condition) {
    passed++;
    console.log("  PASS", name);
  } else {
    failed++;
    console.log("  FAIL", name, detail);
  }
}

(async () => {
  console.log("Health");
  check("health ok", (await call("GET", "/health")).status === 200);

  console.log("Auth");
  const admin = await call("POST", "/auth/login", { body: { email: "admin@unilibrary.edu", password: "admin123" } });
  check("admin login", admin.status === 200 && admin.data.user.role === "admin");
  const A = admin.data.token;
  check("wrong password rejected", (await call("POST", "/auth/login", { body: { email: "admin@unilibrary.edu", password: "nope" } })).status === 401);

  const email = `smoke${Date.now()}@test.edu`;
  const signup = await call("POST", "/auth/signup", { body: { name: "Smoke Tester", email, password: "secret12" } });
  check("signup creates a student", signup.status === 201 && signup.data.user.role === "student");
  const S = signup.data.token;
  check("duplicate email rejected", (await call("POST", "/auth/signup", { body: { name: "x", email, password: "secret12" } })).status === 409);
  check("me returns user", (await call("GET", "/auth/me", { token: S })).data.email === email);

  console.log("RBAC");
  check("no token -> 401", (await call("GET", "/reservations")).status === 401);
  check("student cannot add a book -> 403", (await call("POST", "/books", { token: S, body: { title: "x", authorId: 1 } })).status === 403);
  check("student cannot list users -> 403", (await call("GET", "/users", { token: S })).status === 403);
  check("student cannot see stats -> 403", (await call("GET", "/stats", { token: S })).status === 403);

  console.log("Authors CRUD (admin)");
  const author = await call("POST", "/authors", { token: A, body: { name: "Test Author", genre: "Test", totalBooks: 1 } });
  check("create author", author.status === 201);
  const authorId = author.data.id;
  check("update author", (await call("PUT", `/authors/${authorId}`, { token: A, body: { name: "Test Author 2", genre: "Test" } })).data.name === "Test Author 2");

  console.log("Books CRUD (admin)");
  const book = await call("POST", "/books", { token: A, body: { title: "Smoke Book", authorId, genre: "Test", rating: 4, availableCopies: 1 } });
  check("create book", book.status === 201 && book.data.authorName === "Test Author 2");
  const bookId = book.data.id;
  check("list books", (await call("GET", "/books")).data.some((b) => b.id === bookId));
  check("search books", (await call("GET", "/books?search=smoke")).data.length >= 1);
  check("update book", (await call("PUT", `/books/${bookId}`, { token: A, body: { title: "Smoke Book 2", authorId, availableCopies: 1 } })).data.title === "Smoke Book 2");
  check("bad rating rejected", (await call("PUT", `/books/${bookId}`, { token: A, body: { title: "x", authorId, rating: 9 } })).status === 400);

  console.log("Reservations");
  const future = new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0];
  const res1 = await call("POST", "/reservations", { token: S, body: { bookId, returnDate: future } });
  check("student reserves", res1.status === 201);
  check("copies went down", (await call("GET", `/books/${bookId}`)).data.availableCopies === 0);
  check("no copies left -> 409", (await call("POST", "/reservations", { token: S, body: { bookId, returnDate: future } })).status === 409);
  check("past date rejected", (await call("POST", "/reservations", { token: S, body: { bookId, returnDate: "2000-01-01" } })).status === 400);
  check("student sees only own", (await call("GET", "/reservations", { token: S })).data.every((r) => r.userId === signup.data.user.id));
  check("admin sees all", (await call("GET", "/reservations", { token: A })).data.length >= 2);
  check("student cannot mark returned -> 403", (await call("PATCH", `/reservations/${res1.data.id}/return`, { token: S })).status === 403);
  check("admin marks returned", (await call("PATCH", `/reservations/${res1.data.id}/return`, { token: A })).data.status === "Returned");
  check("copies back up", (await call("GET", `/books/${bookId}`)).data.availableCopies === 1);
  const res2 = await call("POST", "/reservations", { token: S, body: { bookId, returnDate: future } });
  check("student cancels", (await call("DELETE", `/reservations/${res2.data.id}`, { token: S })).status === 200);
  check("copies restored after cancel", (await call("GET", `/books/${bookId}`)).data.availableCopies === 1);

  console.log("Comments CRUD");
  const c = await call("POST", "/comments", { token: S, body: { bookId, text: "Great book" } });
  check("student comments", c.status === 201);
  check("comment shows on book", (await call("GET", `/books/${bookId}`)).data.comments.some((x) => x.id === c.data.id));
  check("student edits own comment", (await call("PUT", `/comments/${c.data.id}`, { token: S, body: { text: "Edited" } })).data.text === "Edited");
  check("my comments", (await call("GET", "/comments/mine", { token: S })).data.length === 1);
  const otherComment = (await call("GET", "/comments", { token: A })).data.find((x) => x.userId !== signup.data.user.id);
  check("student cannot delete others' comment -> 403", (await call("DELETE", `/comments/${otherComment.id}`, { token: S })).status === 403);
  check("student deletes own comment", (await call("DELETE", `/comments/${c.data.id}`, { token: S })).status === 200);

  console.log("Users (admin) and profile");
  check("student updates profile", (await call("PUT", "/users/me", { token: S, body: { name: "Smoke Renamed" } })).data.name === "Smoke Renamed");
  check("admin lists users", (await call("GET", "/users", { token: A })).data.length >= 3);
  check("admin changes role", (await call("PATCH", `/users/${signup.data.user.id}/role`, { token: A, body: { role: "admin" } })).status === 200);
  check("stats", (await call("GET", "/stats", { token: A })).data.counts.books >= 7);

  console.log("Clean up");
  check("delete book", (await call("DELETE", `/books/${bookId}`, { token: A })).status === 200);
  check("delete author", (await call("DELETE", `/authors/${authorId}`, { token: A })).status === 200);
  check("delete user", (await call("DELETE", `/users/${signup.data.user.id}`, { token: A })).status === 200);

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch((err) => {
  console.error("Smoke test crashed:", err.message);
  process.exit(1);
});
