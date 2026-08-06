import React, { useState } from "react";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import BooksPage from "./pages/BooksPage";
import BookDetailPage from "./pages/BookDetailPage";
import AuthorDetailPage from "./pages/AuthorDetailPage";
import MyReservationsPage from "./pages/MyReservationsPage";
import AboutContactPage from "./pages/AboutContactPage";
import { initialBooks, initialAuthors, initialReservations } from "./data/mockData";
import "./App.css";

function App() {
  const [books, setBooks] = useState(initialBooks);
  const [authors] = useState(initialAuthors);
  const [reservations, setReservations] = useState(initialReservations);
  const [activePage, setActivePage] = useState("home");
  const [selectedBookId, setSelectedBookId] = useState(null);
  const [selectedAuthorId, setSelectedAuthorId] = useState(null);

  const handleSelectBook = (id) => {
    setSelectedBookId(id);
    setActivePage("book-detail");
    window.scrollTo(0, 0);
  };

  const handleSelectAuthor = (id) => {
    setSelectedAuthorId(id);
    setActivePage("author-detail");
    window.scrollTo(0, 0);
  };

  const handlePageChange = (page) => {
    setActivePage(page);
    window.scrollTo(0, 0);
  };

  const handleAddReservation = (book, returnDate) => {
    const newRes = {
      id: `RES-${Math.floor(1000 + Math.random() * 9000)}`,
      bookId: book.id,
      bookTitle: book.title,
      bookCover: book.coverImage,
      reserveDate: new Date().toISOString().split("T")[0],
      returnDate: returnDate,
      status: "Active"
    };

    setReservations([newRes, ...reservations]);

    setBooks(books.map(b => {
      if (b.id === book.id && b.availableCopies > 0) {
        return { ...b, availableCopies: b.availableCopies - 1 };
      }
      return b;
    }));
  };

  const handleCancelReservation = (id) => {
    setReservations(reservations.filter(r => r.id !== id));
  };

  const handleAddComment = (bookId, comment) => {
    setBooks(books.map(b => {
      if (b.id === bookId) {
        return {
          ...b,
          comments: [...(b.comments || []), comment]
        };
      }
      return b;
    }));
  };

  const currentBook = books.find(b => b.id === selectedBookId);
  const currentAuthor = authors.find(a => a.id === selectedAuthorId);
  const authorBooks = currentAuthor ? books.filter(b => b.authorId === currentAuthor.id) : [];

  return (
    <div className="d-flex flex-column min-vh-100 bg-light-subtle">
      <Navbar
        activePage={activePage}
        setActivePage={handlePageChange}
        reservationsCount={reservations.length}
      />

      <main className="flex-grow-1">
        {activePage === "home" && (
          <HomePage
            books={books}
            authors={authors}
            onSelectBook={handleSelectBook}
            onSelectAuthor={handleSelectAuthor}
            setActivePage={handlePageChange}
          />
        )}

        {activePage === "books" && (
          <BooksPage
            books={books}
            onSelectBook={handleSelectBook}
            onSelectAuthor={handleSelectAuthor}
          />
        )}

        {activePage === "book-detail" && (
          <BookDetailPage
            book={currentBook}
            onSelectAuthor={handleSelectAuthor}
            onAddReservation={handleAddReservation}
            onAddComment={handleAddComment}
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

        {activePage === "reservations" && (
          <MyReservationsPage
            reservations={reservations}
            onCancelReservation={handleCancelReservation}
            onSelectBook={handleSelectBook}
            setActivePage={handlePageChange}
          />
        )}

        {activePage === "about" && (
          <AboutContactPage />
        )}
      </main>
    </div>
  );
}

export default App;
