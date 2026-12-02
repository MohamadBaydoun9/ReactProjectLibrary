import React, { useCallback, useState } from "react";
import Overview from "../components/admin/Overview";
import BooksManager from "../components/admin/BooksManager";
import AuthorsManager from "../components/admin/AuthorsManager";
import ReservationsManager from "../components/admin/ReservationsManager";
import UsersManager from "../components/admin/UsersManager";
import CommentsManager from "../components/admin/CommentsManager";

const TABS = [
  ["overview", "bi-speedometer2", "Overview"],
  ["books", "bi-book", "Books"],
  ["authors", "bi-person-lines-fill", "Authors"],
  ["reservations", "bi-calendar-check", "Reservations"],
  ["users", "bi-people", "Users"],
  ["comments", "bi-chat-left-text", "Comments"],
];

function AdminDashboardPage({ user, authors, onCatalogChanged, onSelectBook }) {
  const [tab, setTab] = useState("overview");
  const [message, setMessage] = useState(null);

  // stable function, so the managers' data loading runs only once
  const notify = useCallback((type, text) => {
    setMessage({ type, text });
    window.scrollTo(0, 0);
  }, []);

  const shared = { notify, onCatalogChanged };

  return (
    <div className="container py-4">
      <div className="mb-4">
        <h2 className="fw-bold mb-0">Admin Dashboard</h2>
        <p className="text-muted mb-0">Manage the library catalog, reservations and users</p>
      </div>

      {message && (
        <div className={`alert alert-${message.type} alert-dismissible py-2`} role="alert">
          {message.text}
          <button type="button" className="btn-close" aria-label="Close" onClick={() => setMessage(null)}></button>
        </div>
      )}

      <ul className="nav nav-pills flex-nowrap overflow-auto mb-4 pb-1 gap-1">
        {TABS.map(([key, icon, label]) => (
          <li className="nav-item" key={key}>
            <button
              className={`nav-link text-nowrap ${tab === key ? "active" : "text-dark bg-white border"}`}
              onClick={() => {
                setTab(key);
                setMessage(null);
              }}
            >
              <i className={`bi ${icon} me-1`}></i>{label}
            </button>
          </li>
        ))}
      </ul>

      {tab === "overview" && <Overview onSelectBook={onSelectBook} />}
      {tab === "books" && <BooksManager authors={authors} {...shared} />}
      {tab === "authors" && <AuthorsManager authors={authors} {...shared} />}
      {tab === "reservations" && <ReservationsManager {...shared} />}
      {tab === "users" && <UsersManager currentUser={user} {...shared} />}
      {tab === "comments" && <CommentsManager {...shared} />}
    </div>
  );
}

export default AdminDashboardPage;
