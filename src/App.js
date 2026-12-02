import React, { useCallback, useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import BooksPage from "./pages/BooksPage";
import BookDetailPage from "./pages/BookDetailPage";
import AuthorDetailPage from "./pages/AuthorDetailPage";
import AboutContactPage from "./pages/AboutContactPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import UserDashboardPage from "./pages/UserDashboardPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import { api, getToken, saveToken, clearToken } from "./api";
import "./App.css";

// Pages that need a logged-in user
const PROTECTED_PAGES = ["dashboard", "admin"];

function App() {
  const [user, setUser] = useState(null);
  const [books, setBooks] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [activePage, setActivePage] = useState("home");
  const [pageAfterLogin, setPageAfterLogin] = useState(null);
  const [selectedBookId, setSelectedBookId] = useState(null);
  const [currentBook, setCurrentBook] = useState(null);
  const [selectedAuthorId, setSelectedAuthorId] = useState(null);

  const loadCatalog = useCallback(async () => {
    try {
      const [bookList, authorList] = await Promise.all([api.get("/books"), api.get("/authors")]);
      setBooks(bookList);
      setAuthors(authorList);
      setCatalogError("");
    } catch (err) {
      setCatalogError(err.message);
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  const loadReservations = useCallback(async () => {
    if (!getToken()) return setReservations([]);
    try {
      setReservations(await api.get("/reservations"));
    } catch {
      setReservations([]);
    }
  }, []);

  const loadBook = useCallback(async (id) => {
    try {
      setCurrentBook(await api.get(`/books/${id}`));
    } catch {
      setCurrentBook(null);
    }
  }, []);

  // On start: load the catalog and restore the saved login
  useEffect(() => {
    loadCatalog();
    if (getToken()) {
      api.get("/auth/me")
        .then((me) => {
          setUser(me);
          loadReservations();
        })
        .catch(() => clearToken());
    }
  }, [loadCatalog, loadReservations]);

  const handlePageChange = (page) => {
    if (PROTECTED_PAGES.includes(page) && !user) {
      setPageAfterLogin(page);
      setActivePage("login");
    } else {
      setActivePage(page);
    }
    window.scrollTo(0, 0);
  };

  const handleSelectBook = (id) => {
    setSelectedBookId(id);
    setCurrentBook(books.find((b) => b.id === id) || null);
    loadBook(id);
    setActivePage("book-detail");
    window.scrollTo(0, 0);
  };

  const handleSelectAuthor = (id) => {
    setSelectedAuthorId(id);
    setActivePage("author-detail");
    window.scrollTo(0, 0);
  };

  // ---------- Auth ----------
  const finishLogin = ({ token, user: loggedIn }) => {
    saveToken(token);
    setUser(loggedIn);
    loadReservations();
    const next = pageAfterLogin || (loggedIn.role === "admin" ? "admin" : "dashboard");
    setPageAfterLogin(null);
    setActivePage(next === "admin" && loggedIn.role !== "admin" ? "dashboard" : next);
    window.scrollTo(0, 0);
  };

  const handleLogin = async (email, password) => finishLogin(await api.post("/auth/login", { email, password }));
  const handleSignup = async (name, email, password) => finishLogin(await api.post("/auth/signup", { name, email, password }));

  const handleLogout = () => {
    clearToken();
    setUser(null);
    setReservations([]);
    setActivePage("home");
    window.scrollTo(0, 0);
  };

  // ---------- Reservations ----------
  const handleAddReservation = async (book, returnDate) => {
    await api.post("/reservations", { bookId: book.id, returnDate });
    await Promise.all([loadReservations(), loadCatalog(), loadBook(book.id)]);
  };

  const handleCancelReservation = async (id) => {
    await api.delete(`/reservations/${id}`);
    await Promise.all([loadReservations(), loadCatalog()]);
  };

  // ---------- Comments ----------
  const handleAddComment = async (bookId, text) => {
    await api.post("/comments", { bookId, text });
    await loadBook(bookId);
  };

  const handleDeleteComment = async (commentId) => {
    await api.delete(`/comments/${commentId}`);
    if (selectedBookId) await loadBook(selectedBookId);
  };

  const handleProfileUpdate = async (name) => {
    const updated = await api.put("/users/me", { name });
    setUser({ ...user, name: updated.name });
  };

  // Admin changed books/authors: refresh everything that shows them
  const handleCatalogChanged = async () => {
    await Promise.all([loadCatalog(), loadReservations()]);
  };

  const currentAuthor = authors.find((a) => a.id === selectedAuthorId);
  const authorBooks = currentAuthor ? books.filter((b) => b.authorId === currentAuthor.id) : [];
  const activeReservations = reservations.filter((r) => r.status === "Active" && (!user || r.userId === user.id));

  return (
    <div className="d-flex flex-column min-vh-100 bg-light-subtle">
      <Navbar
        activePage={activePage}
        setActivePage={handlePageChange}
        user={user}
        reservationsCount={activeReservations.length}
        onLogout={handleLogout}
      />

      <main className="flex-grow-1">
        {catalogError && ["home", "books"].includes(activePage) && (
          <div className="container pt-4">
            <div className="alert alert-warning d-flex justify-content-between align-items-center mb-0">
              <span><i className="bi bi-wifi-off me-2"></i>{catalogError}</span>
              <button className="btn btn-sm btn-outline-dark" onClick={loadCatalog}>Retry</button>
            </div>
          </div>
        )}

        {activePage === "home" && (
          <HomePage
            books={books}
            authors={authors}
            loading={catalogLoading}
            onSelectBook={handleSelectBook}
            onSelectAuthor={handleSelectAuthor}
            setActivePage={handlePageChange}
          />
        )}

        {activePage === "books" && (
          <BooksPage
            books={books}
            loading={catalogLoading}
            onSelectBook={handleSelectBook}
            onSelectAuthor={handleSelectAuthor}
          />
        )}

        {activePage === "book-detail" && (
          <BookDetailPage
            book={currentBook}
            user={user}
            onSelectAuthor={handleSelectAuthor}
            onAddReservation={handleAddReservation}
            onAddComment={handleAddComment}
            onDeleteComment={handleDeleteComment}
            onLoginRequired={() => {
              setPageAfterLogin("book-detail");
              handlePageChange("login");
            }}
            onBack={() => handlePageChange("books")}
          />
        )}

        {activePage === "author-detail" && (
          <AuthorDetailPage
            author={currentAuthor}
            authorBooks={authorBooks}
            onSelectBook={handleSelectBook}
            onBack={() => handlePageChange("books")}
          />
        )}

        {activePage === "about" && <AboutContactPage />}

        {activePage === "login" && <LoginPage onLogin={handleLogin} setActivePage={handlePageChange} />}

        {activePage === "signup" && <SignupPage onSignup={handleSignup} setActivePage={handlePageChange} />}

        {activePage === "dashboard" && user && (
          <UserDashboardPage
            user={user}
            reservations={reservations.filter((r) => r.userId === user.id)}
            onCancelReservation={handleCancelReservation}
            onSelectBook={handleSelectBook}
            onProfileUpdate={handleProfileUpdate}
            setActivePage={handlePageChange}
          />
        )}

        {activePage === "admin" && user && (
          user.role === "admin" ? (
            <AdminDashboardPage
              user={user}
              authors={authors}
              onCatalogChanged={handleCatalogChanged}
              onSelectBook={handleSelectBook}
            />
          ) : (
            <div className="container py-5 text-center">
              <i className="bi bi-shield-lock fs-1 text-danger d-block mb-2"></i>
              <h4>Admins only</h4>
              <p className="text-muted">You do not have permission to open the admin dashboard.</p>
              <button className="btn btn-primary" onClick={() => handlePageChange("dashboard")}>Go to My Dashboard</button>
            </div>
          )
        )}
      </main>

      <footer className="bg-white border-top py-3 mt-4">
        <div className="container small text-muted d-flex flex-column flex-md-row justify-content-between gap-1">
          <span><i className="bi bi-journal-bookmark-fill text-primary me-1"></i>UniLibrary – Online Library Reservation System</span>
          <span>CSCI426 Advanced Web Programming</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
