import React, { useState } from "react";

function BookDetailPage({ book, onSelectAuthor, onAddReservation, onAddComment, onBack }) {
  const [returnDate, setReturnDate] = useState("");
  const [userName, setUserName] = useState("");
  const [commentText, setCommentText] = useState("");
  const [reservationMessage, setReservationMessage] = useState("");

  if (!book) {
    return (
      <div className="container py-5 text-center">
        <h4>Book not found</h4>
        <button className="btn btn-primary mt-3" onClick={onBack}>Back to Catalog</button>
      </div>
    );
  }

  const handleReserve = (e) => {
    e.preventDefault();
    if (!returnDate) return;

    onAddReservation(book, returnDate);
    setReservationMessage(`Successfully reserved "${book.title}" until ${returnDate}!`);
    setReturnDate("");
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!userName.trim() || !commentText.trim()) return;

    onAddComment(book.id, {
      id: Date.now(),
      user: userName,
      text: commentText,
      date: new Date().toISOString().split("T")[0]
    });

    setUserName("");
    setCommentText("");
  };

  return (
    <div className="container py-4">
      <button className="btn btn-outline-secondary btn-sm mb-4" onClick={onBack}>
        <i className="bi bi-arrow-left me-1"></i> Back to Books Catalog
      </button>

      {reservationMessage && (
        <div className="alert alert-success alert-dismissible fade show mb-4" role="alert">
          <i className="bi bi-check-circle-fill me-2"></i>
          {reservationMessage}
          <button 
            type="button" 
            className="btn-close" 
            onClick={() => setReservationMessage("")}
          ></button>
        </div>
      )}

      <div className="card border-0 shadow-sm rounded-3 overflow-hidden mb-5">
        <div className="row g-0">
          <div className="col-md-4">
            <img 
              src={book.coverImage} 
              className="img-fluid h-100 w-100" 
              alt={book.title}
              style={{ minHeight: "350px", objectFit: "cover" }}
            />
          </div>
          <div className="col-md-8">
            <div className="card-body p-4">
              <div className="d-flex justify-content-end mb-2">
                <span className="text-warning fs-5 fw-bold">
                  <i className="bi bi-star-fill me-1"></i>{book.rating} / 5
                </span>
              </div>
              <h2 className="fw-bold mb-2">{book.title}</h2>
              <h5 className="text-muted mb-3">
                By{" "}
                <button 
                  className="btn btn-link p-0 text-decoration-none fw-bold text-primary fs-5"
                  onClick={() => onSelectAuthor(book.authorId)}
                >
                  {book.authorName}
                </button>
              </h5>

              <div className="row g-3 mb-4 text-center">
                <div className="col-4">
                  <div className="p-2 bg-light rounded border">
                    <small className="text-muted d-block">Published</small>
                    <strong>{book.publishedYear}</strong>
                  </div>
                </div>
                <div className="col-4">
                  <div className="p-2 bg-light rounded border">
                    <small className="text-muted d-block">Length</small>
                    <strong>{book.pages} pages</strong>
                  </div>
                </div>
                <div className="col-4">
                  <div className="p-2 bg-light rounded border">
                    <small className="text-muted d-block">Copies Left</small>
                    <strong className="text-success">{book.availableCopies} available</strong>
                  </div>
                </div>
              </div>

              <h5 className="fw-bold mb-2">Synopsis</h5>
              <p className="text-secondary leading-relaxed mb-4">{book.description}</p>

              <div className="bg-light p-3 rounded-3 border">
                <h6 className="fw-bold mb-2 text-primary">
                  <i className="bi bi-calendar-event me-2"></i>Reserve This Book
                </h6>
                <form onSubmit={handleReserve} className="row g-2 align-items-end">
                  <div className="col-md-8">
                    <label className="form-label small text-muted mb-1">Select Expected Return Date</label>
                    <input 
                      type="date" 
                      className="form-control"
                      value={returnDate}
                      min={new Date().toISOString().split("T")[0]}
                      onChange={(e) => setReturnDate(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <button type="submit" className="btn btn-primary w-100">
                      Confirm Reserve
                    </button>
                  </div>
                </form>
              </div>

            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-md-7">
          <h4 className="fw-bold mb-3">Community Reviews & Comments</h4>
          {(!book.comments || book.comments.length === 0) ? (
            <div className="p-3 bg-light rounded text-muted">No comments yet. Be the first to leave a comment!</div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {book.comments.map((comment) => (
                <div key={comment.id} className="card border-0 shadow-sm p-3 rounded-3">
                  <div className="d-flex justify-content-between mb-1">
                    <strong className="text-primary">{comment.user}</strong>
                    <small className="text-muted">{comment.date}</small>
                  </div>
                  <p className="mb-0 text-dark">{comment.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="col-md-5">
          <div className="card border-0 shadow-sm p-4 rounded-3 bg-light">
            <h5 className="fw-bold mb-3">Leave a Review</h5>
            <form onSubmit={handleCommentSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Your Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Enter your name..."
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Comment</label>
                <textarea 
                  className="form-control" 
                  rows="3" 
                  placeholder="Write your thoughts about this book..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  required
                ></textarea>
              </div>
              <button type="submit" className="btn btn-primary w-100">Post Comment</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookDetailPage;
