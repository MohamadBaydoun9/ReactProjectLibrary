import React, { useState } from "react";

function BooksPage({ books, loading, onSelectBook, onSelectAuthor }) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredBooks = books.filter((book) => {
    return book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
           book.authorName.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="container py-4">
      <div className="text-center mb-4">
        <h2 className="fw-bold">Library Catalog</h2>
        <p className="text-muted">Browse our collection of books and find your next favorite read</p>
      </div>

      <div className="row justify-content-center mb-4">
        <div className="col-md-8 col-lg-6">
          <div className="input-group">
            <span className="input-group-text bg-white border-end-0">
              <i className="bi bi-search text-muted"></i>
            </span>
            <input 
              type="text" 
              className="form-control border-start-0 ps-0" 
              placeholder="Search by book title or author..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5 text-muted">
          <div className="spinner-border text-primary mb-2" role="status"></div>
          <div className="small">Loading books...</div>
        </div>
      ) : filteredBooks.length === 0 ? (
        <div className="text-center py-5 bg-light rounded-3 border">
          <i className="bi bi-journal-x fs-1 text-muted d-block mb-2"></i>
          <h5>No books found</h5>
          <p className="text-muted small">Try adjusting your search query.</p>
          <button 
            className="btn btn-outline-primary btn-sm"
            onClick={() => setSearchTerm("")}
          >
            Clear Search
          </button>
        </div>
      ) : (
        <div className="row g-4">
          {filteredBooks.map((book) => (
            <div key={book.id} className="col-md-4 col-lg-3">
              <div className="card h-100 border-0 shadow-sm rounded-3 overflow-hidden">
                <img 
                  src={book.coverImage} 
                  className="card-img-top" 
                  alt={book.title}
                  style={{ height: "220px", objectFit: "cover" }}
                />
                <div className="card-body d-flex flex-column">
                  <div className="d-flex justify-content-end mb-2">
                    <span className={`badge border ${book.availableCopies > 0 ? "bg-success-subtle text-success border-success-subtle" : "bg-danger-subtle text-danger border-danger-subtle"}`}>
                      {book.availableCopies} available
                    </span>
                  </div>
                  <h6 className="card-title fw-bold text-truncate mb-1">{book.title}</h6>
                  <p className="card-text text-muted small mb-2">
                    By{" "}
                    <button 
                      className="btn btn-link p-0 text-decoration-none fw-semibold text-dark small"
                      onClick={() => onSelectAuthor(book.authorId)}
                    >
                      {book.authorName}
                    </button>
                  </p>
                  <div className="d-flex align-items-center mb-3">
                    <span className="text-warning small me-2">
                      <i className="bi bi-star-fill me-1"></i>{book.rating}
                    </span>
                    <span className="text-muted small">• {book.pages} pages</span>
                  </div>
                  <button 
                    className="btn btn-primary btn-sm w-100 mt-auto"
                    onClick={() => onSelectBook(book.id)}
                  >
                    View Details & Reserve
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default BooksPage;
