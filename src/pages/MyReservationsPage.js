import React from "react";

function MyReservationsPage({ reservations, onCancelReservation, onSelectBook, setActivePage }) {
  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-0">My Reserved Books</h2>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setActivePage("books")}>
          <i className="bi bi-plus-lg me-1"></i> Reserve New Book
        </button>
      </div>

      {reservations.length === 0 ? (
        <div className="text-center py-5 bg-white border rounded-3 shadow-sm">
          <i className="bi bi-bookmark-dash fs-1 text-muted d-block mb-3"></i>
          <h4>No Active Reservations</h4>
          <p className="text-muted small mb-4">You have not reserved any books yet.</p>
          <button className="btn btn-primary" onClick={() => setActivePage("books")}>
            Browse Books Catalog
          </button>
        </div>
      ) : (
        <div className="row g-4">
          {reservations.map((res) => (
            <div key={res.id} className="col-md-6">
              <div className="card border-0 shadow-sm rounded-3 overflow-hidden">
                <div className="row g-0 align-items-center">
                  <div className="col-4">
                    <img 
                      src={res.bookCover} 
                      alt={res.bookTitle} 
                      className="img-fluid h-100 w-100"
                      style={{ height: "160px", objectFit: "cover" }}
                    />
                  </div>
                  <div className="col-8">
                    <div className="card-body p-3">
                      <div className="d-flex justify-content-start mb-1">
                        <span className="badge bg-success-subtle text-success border border-success-subtle">
                          {res.status}
                        </span>
                      </div>
                      <h6 className="card-title fw-bold mb-2 text-truncate">{res.bookTitle}</h6>
                      <div className="small text-muted mb-3">
                        <div><i className="bi bi-calendar-check me-1"></i> Reserved: {res.reserveDate}</div>
                        <div><i className="bi bi-calendar-event text-danger me-1"></i> Return By: <strong>{res.returnDate}</strong></div>
                      </div>
                      <div className="d-flex gap-2">
                        <button 
                          className="btn btn-outline-primary btn-sm flex-grow-1"
                          onClick={() => onSelectBook(res.bookId)}
                        >
                          View Book
                        </button>
                        <button 
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => onCancelReservation(res.id)}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyReservationsPage;
