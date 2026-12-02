import React, { useState } from "react";
import { api } from "../../api";

const EMPTY_AUTHOR = { name: "", genre: "", totalBooks: 0, image: "", bio: "" };

// Authors come from App (they are already loaded for the catalog),
// so after a change we just ask App to reload them.
function AuthorsManager({ authors, notify, onCatalogChanged }) {
  const [form, setForm] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_AUTHOR);
  };

  const openEdit = (author) => {
    setEditingId(author.id);
    setForm({ ...EMPTY_AUTHOR, ...author, image: author.image || "", bio: author.bio || "", genre: author.genre || "" });
    window.scrollTo(0, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/authors/${editingId}`, form);
        notify("success", `${form.name} was updated.`);
      } else {
        await api.post("/authors", form);
        notify("success", `${form.name} was added.`);
      }
      setForm(null);
      await onCatalogChanged();
    } catch (err) {
      notify("danger", err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (author) => {
    if (!window.confirm(`Delete ${author.name}? All of this author's books will be deleted too.`)) return;
    try {
      await api.delete(`/authors/${author.id}`);
      notify("success", `${author.name} was deleted.`);
      await onCatalogChanged();
    } catch (err) {
      notify("danger", err.message);
    }
  };

  return (
    <>
      {form && (
        <div className="card border-0 shadow-sm rounded-3 p-4 mb-4">
          <h5 className="fw-bold mb-3">{editingId ? "Edit Author" : "Add New Author"}</h5>
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold" htmlFor="author-name">Name</label>
              <input id="author-name" className="form-control" value={form.name} onChange={update("name")} required />
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label small fw-semibold" htmlFor="author-genre">Genre</label>
              <input id="author-genre" className="form-control" value={form.genre} onChange={update("genre")} />
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label small fw-semibold" htmlFor="author-total">Published Books</label>
              <input id="author-total" type="number" min="0" className="form-control" value={form.totalBooks} onChange={update("totalBooks")} />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold" htmlFor="author-image">Photo URL</label>
              <input id="author-image" type="url" className="form-control" placeholder="https://..." value={form.image} onChange={update("image")} />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold" htmlFor="author-bio">Biography</label>
              <textarea id="author-bio" rows="3" className="form-control" value={form.bio} onChange={update("bio")}></textarea>
            </div>
            <div className="col-12 d-flex gap-2">
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : editingId ? "Save Changes" : "Add Author"}</button>
              <button type="button" className="btn btn-outline-secondary" onClick={() => setForm(null)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {!form && (
        <div className="d-flex justify-content-end mb-3">
          <button className="btn btn-primary" onClick={openNew}><i className="bi bi-plus-lg me-1"></i>Add Author</button>
        </div>
      )}

      <div className="table-responsive bg-white border rounded-3 shadow-sm">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-light">
            <tr>
              <th>Author</th>
              <th>Genre</th>
              <th className="text-center">Published Books</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {authors.map((a) => (
              <tr key={a.id}>
                <td>
                  <div className="d-flex align-items-center gap-2">
                    {a.image && <img src={a.image} alt="" className="rounded-circle" style={{ width: "36px", height: "36px", objectFit: "cover" }} />}
                    <span className="fw-semibold">{a.name}</span>
                  </div>
                </td>
                <td>{a.genre}</td>
                <td className="text-center">{a.totalBooks}</td>
                <td className="text-end text-nowrap">
                  <button className="btn btn-outline-primary btn-sm me-1" onClick={() => openEdit(a)} aria-label={`Edit ${a.name}`}><i className="bi bi-pencil"></i></button>
                  <button className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(a)} aria-label={`Delete ${a.name}`}><i className="bi bi-trash"></i></button>
                </td>
              </tr>
            ))}
            {authors.length === 0 && <tr><td colSpan="4" className="text-center text-muted py-4">No authors yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default AuthorsManager;
