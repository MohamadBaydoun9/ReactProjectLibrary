import React, { useCallback, useEffect, useState } from "react";
import { api } from "../api";

function StatCard({ icon, color, label, value }) {
  return (
    <div className="col-6 col-md-3">
      <div className="bg-white border rounded-3 shadow-sm p-3 h-100">
        <div className="d-flex align-items-center gap-2 mb-1">
          <i className={`bi ${icon} text-${color}`}></i>
          <span className="small text-muted">{label}</span>
        </div>
        <div className="fs-3 fw-bold">{value}</div>
      </div>
    </div>
  );
}

function ReservationCard({ res, onSelectBook, onCancel }) {
  const active = res.status === "Active";
  const overdue = active && res.returnDate < new Date().toISOString().split("T")[0];
  return (
    <div className="col-md-6">
      <div className="card border-0 shadow-sm rounded-3 overflow-hidden h-100">
        <div className="row g-0 align-items-center h-100">
          <div className="col-4 h-100">
            <img src={res.bookCover} alt={res.bookTitle} className="img-fluid h-100 w-100" style={{ minHeight: "160px", objectFit: "cover" }} />
          </div>
          <div className="col-8">
            <div className="card-body p-3">
              <div className="d-flex gap-1 mb-1">
                <span className={`badge border ${active ? "bg-success-subtle text-success border-success-subtle" : "bg-secondary-subtle text-secondary border-secondary-subtle"}`}>
                  {res.status}
                </span>
                {overdue && <span className="badge bg-danger-subtle text-danger border border-danger-subtle">Overdue</span>}
              </div>
              <h6 className="card-title fw-bold mb-2 text-truncate">{res.bookTitle}</h6>
              <div className="small text-muted mb-3">
                <div><i className="bi bi-calendar-check me-1"></i> Reserved: {res.reserveDate}</div>
                <div><i className="bi bi-calendar-event text-danger me-1"></i> Return By: <strong>{res.returnDate}</strong></div>
              </div>
              <div className="d-flex gap-2">
                <button className="btn btn-outline-primary btn-sm flex-grow-1" onClick={() => onSelectBook(res.bookId)}>
                  View Book
                </button>
                {active && (
                  <button className="btn btn-outline-danger btn-sm" onClick={() => onCancel(res)}>
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function UserDashboardPage({ user, reservations, onCancelReservation, onSelectBook, onProfileUpdate, setActivePage }) {
  const [tab, setTab] = useState("reservations");
  const [comments, setComments] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [name, setName] = useState(user.name);
  const [message, setMessage] = useState(null);

  const loadComments = useCallback(async () => {
    try {
      setComments(await api.get("/comments/mine"));
    } catch (err) {
      setMessage({ type: "danger", text: err.message });
    }
  }, []);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const flash = (type, text) => setMessage({ type, text });

  const handleCancel = async (res) => {
    if (!window.confirm(`Cancel your reservation of "${res.bookTitle}"?`)) return;
    try {
      await onCancelReservation(res.id);
      flash("success", "Reservation cancelled.");
    } catch (err) {
      flash("danger", err.message);
    }
  };

  const saveComment = async (id) => {
    try {
      await api.put(`/comments/${id}`, { text: editText });
      setEditingId(null);
      await loadComments();
      flash("success", "Comment updated.");
    } catch (err) {
      flash("danger", err.message);
    }
  };

  const deleteComment = async (id) => {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await api.delete(`/comments/${id}`);
      await loadComments();
      flash("success", "Comment deleted.");
    } catch (err) {
      flash("danger", err.message);
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      await onProfileUpdate(name);
      flash("success", "Profile saved.");
    } catch (err) {
      flash("danger", err.message);
    }
  };

  const active = reservations.filter((r) => r.status === "Active");
  const returned = reservations.filter((r) => r.status === "Returned");
  const tabs = [
    ["reservations", "bi-bookmark-check", `My Reservations (${reservations.length})`],
    ["comments", "bi-chat-left-text", `My Comments (${comments.length})`],
    ["profile", "bi-person-gear", "Profile"],
  ];

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h2 className="fw-bold mb-0">My Dashboard</h2>
          <p className="text-muted mb-0">Welcome back, {user.name}</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setActivePage("books")}>
          <i className="bi bi-plus-lg me-1"></i> Reserve New Book
        </button>
      </div>

      <div className="row g-3 mb-4">
        <StatCard icon="bi-bookmark-check" color="success" label="Active" value={active.length} />
        <StatCard icon="bi-arrow-counterclockwise" color="secondary" label="Returned" value={returned.length} />
        <StatCard icon="bi-chat-left-text" color="primary" label="Comments" value={comments.length} />
        <StatCard icon="bi-person-badge" color="warning" label="Role" value={<span className="fs-6 text-capitalize">{user.role}</span>} />
      </div>

      {message && (
        <div className={`alert alert-${message.type} alert-dismissible py-2`} role="alert">
          {message.text}
          <button type="button" className="btn-close" aria-label="Close" onClick={() => setMessage(null)}></button>
        </div>
      )}

      <ul className="nav nav-tabs mb-4">
        {tabs.map(([key, icon, label]) => (
          <li className="nav-item" key={key}>
            <button className={`nav-link ${tab === key ? "active fw-semibold" : "text-dark"}`} onClick={() => setTab(key)}>
              <i className={`bi ${icon} me-1`}></i>{label}
            </button>
          </li>
        ))}
      </ul>

      {tab === "reservations" && (
        reservations.length === 0 ? (
          <div className="text-center py-5 bg-white border rounded-3 shadow-sm">
            <i className="bi bi-bookmark-dash fs-1 text-muted d-block mb-3"></i>
            <h4>No Reservations Yet</h4>
            <p className="text-muted small mb-4">You have not reserved any books yet.</p>
            <button className="btn btn-primary" onClick={() => setActivePage("books")}>Browse Books Catalog</button>
          </div>
        ) : (
          <div className="row g-4">
            {reservations.map((res) => (
              <ReservationCard key={res.id} res={res} onSelectBook={onSelectBook} onCancel={handleCancel} />
            ))}
          </div>
        )
      )}

      {tab === "comments" && (
        comments.length === 0 ? (
          <div className="text-center py-5 bg-white border rounded-3 shadow-sm">
            <i className="bi bi-chat-left fs-1 text-muted d-block mb-3"></i>
            <h4>No Comments Yet</h4>
            <p className="text-muted small mb-0">Open any book to leave your first comment.</p>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {comments.map((c) => (
              <div key={c.id} className="card border-0 shadow-sm p-3 rounded-3">
                <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                  <button className="btn btn-link p-0 fw-semibold text-decoration-none text-start" onClick={() => onSelectBook(c.bookId)}>
                    {c.bookTitle}
                  </button>
                  <small className="text-muted text-nowrap">{c.date}</small>
                </div>
                {editingId === c.id ? (
                  <>
                    <textarea className="form-control mb-2" rows="2" value={editText} onChange={(e) => setEditText(e.target.value)} aria-label="Edit comment"></textarea>
                    <div className="d-flex gap-2">
                      <button className="btn btn-primary btn-sm" onClick={() => saveComment(c.id)} disabled={!editText.trim()}>Save</button>
                      <button className="btn btn-outline-secondary btn-sm" onClick={() => setEditingId(null)}>Cancel</button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="mb-2">{c.text}</p>
                    <div className="d-flex gap-2">
                      <button className="btn btn-outline-primary btn-sm" onClick={() => { setEditingId(c.id); setEditText(c.text); }}>
                        <i className="bi bi-pencil me-1"></i>Edit
                      </button>
                      <button className="btn btn-outline-danger btn-sm" onClick={() => deleteComment(c.id)}>
                        <i className="bi bi-trash me-1"></i>Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )
      )}

      {tab === "profile" && (
        <div className="row">
          <div className="col-lg-6">
            <div className="card border-0 shadow-sm rounded-3 p-4">
              <form onSubmit={saveProfile}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold" htmlFor="profile-name">Full Name</label>
                  <input id="profile-name" className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold" htmlFor="profile-email">Email</label>
                  <input id="profile-email" className="form-control" value={user.email} disabled />
                </div>
                <div className="mb-4 small text-muted">
                  Member since {String(user.createdAt || "").split(" ")[0] || "—"}
                </div>
                <button type="submit" className="btn btn-primary">Save Changes</button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserDashboardPage;
