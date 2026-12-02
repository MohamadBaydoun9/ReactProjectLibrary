import React, { useCallback, useEffect, useState } from "react";
import { api } from "../../api";

function CommentsManager({ notify }) {
  const [comments, setComments] = useState([]);

  const load = useCallback(async () => {
    try {
      setComments(await api.get("/comments"));
    } catch (err) {
      notify("danger", err.message);
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (c) => {
    if (!window.confirm(`Delete this comment by ${c.user}?`)) return;
    try {
      await api.delete(`/comments/${c.id}`);
      notify("success", "Comment deleted.");
      await load();
    } catch (err) {
      notify("danger", err.message);
    }
  };

  return (
    <div className="table-responsive bg-white border rounded-3 shadow-sm">
      <table className="table table-hover align-middle mb-0">
        <thead className="table-light">
          <tr>
            <th>Comment</th>
            <th>Book</th>
            <th>By</th>
            <th>Date</th>
            <th className="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>
          {comments.map((c) => (
            <tr key={c.id}>
              <td style={{ minWidth: "240px" }}>{c.text}</td>
              <td>{c.bookTitle}</td>
              <td>{c.user}</td>
              <td className="text-nowrap">{c.date}</td>
              <td className="text-end">
                <button className="btn btn-outline-danger btn-sm" onClick={() => remove(c)} aria-label="Delete comment"><i className="bi bi-trash"></i></button>
              </td>
            </tr>
          ))}
          {comments.length === 0 && <tr><td colSpan="5" className="text-center text-muted py-4">No comments yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

export default CommentsManager;
