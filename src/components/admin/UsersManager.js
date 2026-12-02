import React, { useCallback, useEffect, useState } from "react";
import { api } from "../../api";

function UsersManager({ currentUser, notify, onCatalogChanged }) {
  const [users, setUsers] = useState([]);

  const load = useCallback(async () => {
    try {
      setUsers(await api.get("/users"));
    } catch (err) {
      notify("danger", err.message);
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const changeRole = async (u, role) => {
    try {
      await api.patch(`/users/${u.id}/role`, { role });
      notify("success", `${u.name} is now ${role === "admin" ? "an admin" : "a student"}.`);
      await load();
    } catch (err) {
      notify("danger", err.message);
    }
  };

  const remove = async (u) => {
    if (!window.confirm(`Delete ${u.name}? Their reservations and comments will be deleted too.`)) return;
    try {
      await api.delete(`/users/${u.id}`);
      notify("success", `${u.name} was deleted.`);
      await Promise.all([load(), onCatalogChanged()]);
    } catch (err) {
      notify("danger", err.message);
    }
  };

  return (
    <div className="table-responsive bg-white border rounded-3 shadow-sm">
      <table className="table table-hover align-middle mb-0">
        <thead className="table-light">
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th className="text-center">Reservations</th>
            <th>Joined</th>
            <th className="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => {
            const isMe = u.id === currentUser.id;
            return (
              <tr key={u.id}>
                <td className="fw-semibold">{u.name}{isMe && <span className="text-muted small"> (you)</span>}</td>
                <td>{u.email}</td>
                <td style={{ minWidth: "130px" }}>
                  <select
                    className="form-select form-select-sm"
                    value={u.role}
                    disabled={isMe}
                    onChange={(e) => changeRole(u, e.target.value)}
                    aria-label={`Role of ${u.name}`}
                  >
                    <option value="student">Student</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td className="text-center">{u.reservations}</td>
                <td className="text-nowrap">{String(u.createdAt).split(" ")[0]}</td>
                <td className="text-end">
                  <button className="btn btn-outline-danger btn-sm" disabled={isMe} onClick={() => remove(u)} aria-label={`Delete ${u.name}`}>
                    <i className="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default UsersManager;
