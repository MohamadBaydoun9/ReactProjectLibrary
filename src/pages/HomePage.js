import React from "react";

function HomePage({ books, authors, onSelectBook, onSelectAuthor, setActivePage }) {
  const featuredBooks = books.slice(0, 3);

  return (
    <div>
      <div className="bg-primary bg-gradient text-white py-5 mb-5 rounded-3 shadow-sm text-center">
        <div className="container py-4">
          <h1 className="display-4 fw-bold mb-3">Welcome to UniLibrary</h1>
          <p className="lead max-w-xl mx-auto mb-4 opacity-90">
            Discover thousands of books, explore popular authors, and reserve your next read with a single click.
          </p>
          <div className="d-flex justify-content-center">
            <button 
              className="btn btn-light text-primary btn-lg fw-semibold px-4 shadow-sm"
              onClick={() => setActivePage("books")}
            >
              Explore Books
            </button>
          </div>
        </div>
      </div>

      <div className="container mb-5">
        <div className="row text-center gy-4">
          <div className="col-md-3">
            <div className="p-3 bg-white border rounded-3 shadow-sm">
              <i className="bi bi-book text-primary fs-1 mb-2 d-block"></i>
              <h3 className="fw-bold mb-1">{books.length}+</h3>
              <p className="text-muted mb-0">Books Available</p>
            </div>
          </div>
          <div className="col-md-3">
            <div className="p-3 bg-white border rounded-3 shadow-sm">
              <i className="bi bi-people text-primary fs-1 mb-2 d-block"></i>
              <h3 className="fw-bold mb-1">{authors.length}+</h3>
              <p className="text-muted mb-0">Featured Authors</p>
            </div>
          </div>
          <div className="col-md-3">
            <div className="p-3 bg-white border rounded-3 shadow-sm">
              <i className="bi bi-bookmark-check text-primary fs-1 mb-2 d-block"></i>
              <h3 className="fw-bold mb-1">Easy</h3>
              <p className="text-muted mb-0">Instant Reservation</p>
            </div>
          </div>
          <div className="col-md-3">
            <div className="p-3 bg-white border rounded-3 shadow-sm">
              <i className="bi bi-shield-check text-primary fs-1 mb-2 d-block"></i>
              <h3 className="fw-bold mb-1">Free</h3>
              <p className="text-muted mb-0">Student Access</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mb-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold mb-1">Featured Books</h2>
            <p className="text-muted mb-0">Handpicked top-rated books in our library</p>
          </div>
          <button 
            className="btn btn-outline-primary btn-sm"
            onClick={() => setActivePage("books")}
          >
            View All Books <i className="bi bi-arrow-right ms-1"></i>
          </button>
        </div>

        <div className="row g-4">
          {featuredBooks.map((book) => (
            <div key={book.id} className="col-md-4">
              <div className="card h-100 border-0 shadow-sm rounded-3 overflow-hidden">
                <img 
                  src={book.coverImage} 
                  className="card-img-top" 
                  alt={book.title}
                  style={{ height: "240px", objectFit: "cover" }}
                />
                <div className="card-body d-flex flex-column">
                  <div className="d-flex justify-content-end mb-2">
                    <span className="text-warning small fw-bold">
                      <i className="bi bi-star-fill me-1"></i>{book.rating}
                    </span>
                  </div>
                  <h5 className="card-title fw-bold text-truncate">{book.title}</h5>
                  <p className="card-text text-muted small mb-3">
                    By{" "}
                    <button 
                      className="btn btn-link p-0 text-decoration-none fw-semibold text-dark"
                      onClick={() => onSelectAuthor(book.authorId)}
                    >
                      {book.authorName}
                    </button>
                  </p>
                  <p className="card-text text-secondary small flex-grow-1">
                    {book.description.substring(0, 90)}...
                  </p>
                  <button 
                    className="btn btn-primary btn-sm w-100 mt-2"
                    onClick={() => onSelectBook(book.id)}
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="container mb-5">
        <div className="bg-light p-4 rounded-3 border">
          <h3 className="fw-bold mb-3">Featured Authors</h3>
          <div className="row g-3">
            {authors.slice(0, 4).map((author) => (
              <div key={author.id} className="col-md-3 col-6">
                <div 
                  className="p-3 bg-white rounded border text-center cursor-pointer shadow-sm h-100"
                  style={{ cursor: "pointer" }}
                  onClick={() => onSelectAuthor(author.id)}
                >
                  <img 
                    src={author.image} 
                    alt={author.name} 
                    className="rounded-circle mb-2"
                    style={{ width: "70px", height: "70px", objectFit: "cover" }}
                  />
                  <h6 className="fw-bold mb-0 text-dark">{author.name}</h6>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
