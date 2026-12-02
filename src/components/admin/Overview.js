import React, { useEffect, useState } from "react";
import { api } from "../../api";

const CARDS = [
  ["books", "bi-book", "primary", "Books"],
  ["authors", "bi-person-lines-fill", "info", "Authors"],
  ["students", "bi-people", "success", "Students"],
  ["activeReservations", "bi-calendar-check", "warning", "Active Reservations"],
  ["comments", "bi-chat-left-text", "secondary", "Comments"],
];

function Overview({ onSelectBook }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/stats").then(setStats).catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!stats) return <div className="text-center py-5"><div className="spinner-border text-primary" role="status"></div></div>;

  const maxGenre = Math.max(1, ...stats.booksByGenre.map((g) => g.books));

  return (
    <>
      <div className="row g-3 mb-4">
        {CARDS.map(([key, icon, color, label]) => (
          <div className="col-6 col-md-4 col-lg" key={key}>
            <div className="bg-white border rounded-3 shadow-sm p-3 h-100">
              <div className="d-flex align-items-center gap-2 mb-1">
                <i className={`bi ${icon} text-${color}`}></i>
                <span className="small text-muted">{label}</span>
              </div>
              <div className="fs-3 fw-bold">{stats.counts[key]}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <div className="bg-white border rounded-3 shadow-sm p-4 h-100">
            <h5 className="fw-bold mb-3">Most Reserved Books</h5>
            <ol className="list-group list-group-numbered list-group-flush">
              {stats.popularBooks.map((b) => (
                <li key={b.id} className="list-group-item d-flex justify-content-between align-items-center px-0">
                  <button className="btn btn-link p-0 ms-2 me-auto text-decoration-none text-dark text-start" onClick={() => onSelectBook(b.id)}>
                    {b.title}
                  </button>
                  <span className="badge bg-primary rounded-pill">{b.reservations}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="bg-white border rounded-3 shadow-sm p-4 h-100">
            <h5 className="fw-bold mb-3">Books by Genre</h5>
            {stats.booksByGenre.map((g) => (
              <div key={g.genre} className="mb-3">
                <div className="d-flex justify-content-between small mb-1">
                  <span>{g.genre}</span>
                  <span className="text-muted">{g.books}</span>
                </div>
                <div className="progress" style={{ height: "8px" }} role="progressbar" aria-label={`${g.genre} books`} aria-valuenow={g.books} aria-valuemin="0" aria-valuemax={maxGenre}>
                  <div className="progress-bar" style={{ width: `${(g.books / maxGenre) * 100}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

export default Overview;
