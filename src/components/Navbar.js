import React from "react";

function Navbar({ activePage, setActivePage, reservationsCount }) {
  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom shadow-sm sticky-top">
      <div className="container">
        <button 
          className="navbar-brand btn btn-link text-decoration-none fw-bold fs-4 text-primary p-0 border-0"
          onClick={() => setActivePage("home")}
        >
          <i className="bi bi-journal-bookmark-fill me-2"></i>
          UniLibrary
        </button>

        <button 
          className="navbar-toggler" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-4">
            <li className="nav-item">
              <button 
                className={`nav-link btn btn-link text-decoration-none ${activePage === "home" ? "active fw-bold text-primary" : "text-dark"}`}
                onClick={() => setActivePage("home")}
              >
                Home
              </button>
            </li>
            <li className="nav-item">
              <button 
                className={`nav-link btn btn-link text-decoration-none ${activePage === "books" ? "active fw-bold text-primary" : "text-dark"}`}
                onClick={() => setActivePage("books")}
              >
                Books Catalog
              </button>
            </li>
            <li className="nav-item">
              <button 
                className={`nav-link btn btn-link text-decoration-none ${activePage === "reservations" ? "active fw-bold text-primary" : "text-dark"}`}
                onClick={() => setActivePage("reservations")}
              >
                My Reservations
              </button>
            </li>
            <li className="nav-item">
              <button 
                className={`nav-link btn btn-link text-decoration-none ${activePage === "about" ? "active fw-bold text-primary" : "text-dark"}`}
                onClick={() => setActivePage("about")}
              >
                About & Contact
              </button>
            </li>
          </ul>

        </div>
      </div>
    </nav>
  );
}

export default Navbar;
