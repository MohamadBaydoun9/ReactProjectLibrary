import React, { useCallback, useEffect, useState } from "react";
import { api } from "../../api";

function ReservationsManager({ notify, onCatalogChanged }) {
  const [reservations, setReservations] = useState([]);
  const [filter, setFilter] = useState("Active");

  const load = useCallback(async () => {
    try {
      setReservations(await api.get("/reservations"));
    } catch (err) {
      notify("danger", err.message);
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const markReturned = async (r) => {
    try {
      await api.patch(`/reservations/${r.id}/return`);
      notify("success", `"${r.bookTitle}" was marked as returned by ${r.userName}.`);
      await Promise.all([load(), onCatalogChanged()]);
    } catch (err) {
      notify("danger", err.message);
    }
  };

  const remove = async (r) => {
    if (!window.confirm(`Delete ${r.userName}'s reservation of "${r.bookTitle}"?`)) return;
    try {
      await api.delete(`/reservations/${r.id}`);
      notify("success", "Reservation deleted.");
      await Promise.all([load(), onCatalogChanged()]);
    } catch (err) {
      notify("danger", err.message);
    }
  };

  const today = new Date().toISOString().split("T")[0];
  const shown = reservations.filter((r) => filter === "All" || r.status === filter);

  return (
    <>
      <div className="btn-group mb-3" role="group" aria-label="Filter reservations">
        {["Active", "Returned", "All"].map((f) => (
          <button key={f} className={`btn btn-sm ${filter === f ? "btn-primary" : "btn-outline-primary"}`} onClick={() => setFilter(f)}>
            {f} ({f === "All" ? reservations.length : reservations.filter((r) => r.status === f).length})
          </button>
        ))}
      </div>

      <div className="table-responsive bg-white border rounded-3 shadow-sm">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-light">
            <tr>
              <th>Book</th>
              <th>Student</th>
              <th>Reserved</th>
              <th>Return By</th>
              <th>Status</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => {
              const overdue = r.status === "Active" && r.returnDate < today;
              return (
                <tr key={r.id}>
                  <td className="fw-semibold">{r.bookTitle}</td>
                  <td>
                    <div>{r.userName}</div>
                    <div className="small text-muted">{r.userEmail}</div>
                  </td>
                  <td>{r.reserveDate}</td>
                  <td className={overdue ? "text-danger fw-semibold" : ""}>{r.returnDate}{overdue && " (overdue)"}</td>
                  <td>
                    <span className={`badge ${r.status === "Active" ? "bg-success" : "bg-secondary"}`}>{r.status}</span>
                  </td>
                  <td className="text-end text-nowrap">
                    {r.status === "Active" && (
                      <button className="btn btn-outline-success btn-sm me-1" onClick={() => markReturned(r)}>
                        <i className="bi bi-check2-circle me-1"></i>Returned
                      </button>
                    )}
                    <button className="btn btn-outline-danger btn-sm" onClick={() => remove(r)} aria-label="Delete reservation"><i className="bi bi-trash"></i></button>
                  </td>
                </tr>
              );
            })}
            {shown.length === 0 && <tr><td colSpan="6" className="text-center text-muted py-4">No reservations here.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default ReservationsManager;
