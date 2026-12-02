import React, { useState } from "react";

function BookDetailPage({ book, user, onSelectAuthor, onAddReservation, onAddComment, onDeleteComment, onLoginRequired, onBack }) {
  const [returnDate, setReturnDate] = useState("");
  const [commentText, setCommentText] = useState("");
  const [reservationMessage, setReservationMessage] = useState("");
  const [reservationError, setReservationError] = useState("");
  const [commentError, setCommentError] = useState("");
  const [saving, setSaving] = useState(false);

  if (!book) {
    return (
      <div className="container py-5 text-center">
        <h4>Book not found</h4>
        <button className="btn btn-primary mt-3" onClick={onBack}>Back to Catalog</button>
      </div>
    );
  }

  const handleReserve = async (e) => {
    e.preventDefault();
    if (!returnDate) return;
    setReservationError("");
    setSaving(true);
    try {
      await onAddReservation(book, returnDate);
      setReservationMessage(`Successfully reserved "${book.title}" until ${returnDate}!`);
      setReturnDate("");
    } catch (err) {
      setReservationError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setCommentError("");
    try {
      await onAddComment(book.id, commentText);
      setCommentText("");
    } catch (err) {
      setCommentError(err.message);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await onDeleteComment(commentId);
    } catch (err) {
      setCommentError(err.message);
    }
  };

  const comments = book.comments || [];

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
                    <strong className={book.availableCopies > 0 ? "text-success" : "text-danger"}>{book.availableCopies} available</strong>
                  </div>
                </div>
              </div>

              <h5 className="fw-bold mb-2">Synopsis</h5>
              <p className="text-secondary leading-relaxed mb-4">{book.description}</p>

              <div className="bg-light p-3 rounded-3 border">
                <h6 className="fw-bold mb-2 text-primary">
                  <i className="bi bi-calendar-event me-2"></i>Reserve This Book
                </h6>
                {reservationError && (
                  <div className="alert alert-danger py-2 small mb-2">{reservationError}</div>
                )}
                {!user ? (
                  <div className="d-flex flex-wrap align-items-center gap-2">
                    <span className="small text-muted">Log in to reserve this book.</span>
                    <button className="btn btn-primary btn-sm" onClick={onLoginRequired}>
                      <i className="bi bi-box-arrow-in-right me-1"></i>Log In to Reserve
                    </button>
                  </div>
                ) : book.availableCopies < 1 ? (
                  <div className="small text-danger fw-semibold">
                    <i className="bi bi-x-circle me-1"></i>All copies are reserved right now. Please check again later.
                  </div>
                ) : (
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
                    <button type="submit" className="btn btn-primary w-100" disabled={saving}>
                      {saving ? "Reserving..." : "Confirm Reserve"}
                    </button>
                  </div>
                </form>
                )}
              </div>

            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-md-7">
          <h4 className="fw-bold mb-3">Community Reviews & Comments</h4>
          {comments.length === 0 ? (
            <div className="p-3 bg-light rounded text-muted">No comments yet. Be the first to leave a comment!</div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {comments.map((comment) => (
                <div key={comment.id} className="card border-0 shadow-sm p-3 rounded-3">
                  <div className="d-flex justify-content-between mb-1">
                    <strong className="text-primary">{comment.user}</strong>
                    <div className="d-flex align-items-center gap-2">
                      <small className="text-muted">{comment.date}</small>
                      {user && (user.role === "admin" || user.id === comment.userId) && (
                        <button
                          className="btn btn-sm btn-link text-danger p-0"
                          title="Delete comment"
                          aria-label="Delete comment"
                          onClick={() => handleDeleteComment(comment.id)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      )}
                    </div>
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
            {commentError && <div className="alert alert-danger py-2 small">{commentError}</div>}
            {!user ? (
              <div>
                <p className="small text-muted">Log in to share your thoughts about this book.</p>
                <button className="btn btn-outline-primary w-100" onClick={onLoginRequired}>Log In to Comment</button>
              </div>
            ) : (
            <form onSubmit={handleCommentSubmit}>
              <p className="small text-muted mb-2">
                Posting as <strong>{user.name}</strong>
              </p>
              <div className="mb-3">
                <label className="form-label small fw-semibold" htmlFor="comment-text">Comment</label>
                <textarea
                  id="comment-text"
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
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookDetailPage;
