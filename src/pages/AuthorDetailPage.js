import React from "react";

function AuthorDetailPage({ author, authorBooks, onSelectBook, onBack }) {
  if (!author) {
    return (
      <div className="container py-5 text-center">
        <h4>Author not found</h4>
        <button className="btn btn-primary mt-3" onClick={onBack}>Back to Catalog</button>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <button className="btn btn-outline-secondary btn-sm mb-4" onClick={onBack}>
        <i className="bi bi-arrow-left me-1"></i> Back
      </button>

      <div className="bg-white rounded-3 shadow-sm p-4 border mb-5">
        <div className="row align-items-center">
          <div className="col-md-3 text-center mb-3 mb-md-0">
            <img 
              src={author.image} 
              alt={author.name} 
              className="rounded-circle img-thumbnail shadow-sm"
              style={{ width: "160px", height: "160px", objectFit: "cover" }}
            />
          </div>
          <div className="col-md-9">
            <div className="d-flex align-items-center mb-2">
              <h2 className="fw-bold mb-0">{author.name}</h2>
            </div>
            <p className="text-muted small mb-3">
              <i className="bi bi-book-half me-1"></i> Total Published Books: {author.totalBooks}
            </p>
            <p className="text-secondary mb-0 leading-relaxed">{author.bio}</p>
          </div>
        </div>
      </div>

      <h4 className="fw-bold mb-3">Books by {author.name}</h4>
      {authorBooks.length === 0 ? (
        <div className="alert alert-light border">No additional books listed for this author.</div>
      ) : (
        <div className="row g-4">
          {authorBooks.map((book) => (
            <div key={book.id} className="col-md-4">
              <div className="card h-100 border-0 shadow-sm rounded-3 overflow-hidden">
                <img 
                  src={book.coverImage} 
                  className="card-img-top" 
                  alt={book.title}
                  style={{ height: "200px", objectFit: "cover" }}
                />
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title fw-bold text-truncate">{book.title}</h5>
                  <p className="card-text text-muted small flex-grow-1">
                    {(book.description || "").substring(0, 80)}...
                  </p>
                  <button 
                    className="btn btn-outline-primary btn-sm w-100 mt-2"
                    onClick={() => onSelectBook(book.id)}
                  >
                    View Book Details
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

export default AuthorDetailPage;
