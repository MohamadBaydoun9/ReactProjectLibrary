import React from "react";

function NavItem({ page, label, activePage, setActivePage, children }) {
  return (
    <li className="nav-item">
      <button
        className={`nav-link btn btn-link text-decoration-none ${activePage === page ? "active fw-bold text-primary" : "text-dark"}`}
        onClick={() => setActivePage(page)}
      >
        {label}
        {children}
      </button>
    </li>
  );
}

function Navbar({ activePage, setActivePage: openPage, user, reservationsCount, onLogout }) {
  // On phones, close the opened menu after choosing a page
  const setActivePage = (page) => {
    document.getElementById("navbarNav")?.classList.remove("show");
    openPage(page);
  };
  const logout = () => {
    document.getElementById("navbarNav")?.classList.remove("show");
    onLogout();
  };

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
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-4">
            <NavItem page="home" label="Home" activePage={activePage} setActivePage={setActivePage} />
            <NavItem page="books" label="Books Catalog" activePage={activePage} setActivePage={setActivePage} />
            <NavItem page="about" label="About & Contact" activePage={activePage} setActivePage={setActivePage} />
          </ul>

          <ul className="navbar-nav align-items-lg-center gap-lg-2 mb-2 mb-lg-0">
            {user ? (
              <>
                {user.role === "admin" ? (
                  <NavItem page="admin" label="Admin Dashboard" activePage={activePage} setActivePage={setActivePage} />
                ) : (
                  <NavItem page="dashboard" label="My Dashboard" activePage={activePage} setActivePage={setActivePage}>
                    {reservationsCount > 0 && (
                      <span className="badge rounded-pill bg-primary ms-1">{reservationsCount}</span>
                    )}
                  </NavItem>
                )}
                <li className="nav-item d-flex align-items-center gap-2 py-2 py-lg-0">
                  <span className="small text-muted">
                    <i className="bi bi-person-circle me-1"></i>
                    {user.name}
                    {user.role === "admin" && <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle ms-1">Admin</span>}
                  </span>
                  <button className="btn btn-outline-secondary btn-sm" onClick={logout}>
                    <i className="bi bi-box-arrow-right me-1"></i>Log out
                  </button>
                </li>
              </>
            ) : (
              <li className="nav-item d-flex gap-2 py-2 py-lg-0">
                <button className="btn btn-outline-primary btn-sm" onClick={() => setActivePage("login")}>Log In</button>
                <button className="btn btn-primary btn-sm" onClick={() => setActivePage("signup")}>Sign Up</button>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
