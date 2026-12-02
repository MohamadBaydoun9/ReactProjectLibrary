import React, { useCallback, useEffect, useState } from "react";
import { api } from "../../api";

const EMPTY_BOOK = {
  title: "", authorId: "", genre: "", rating: "", pages: "", publishedYear: "",
  coverImage: "", description: "", availableCopies: 1,
};

function BooksManager({ authors, notify, onCatalogChanged }) {
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState(null); // null = form closed
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setBooks(await api.get("/books"));
    } catch (err) {
      notify("danger", err.message);
    }
  }, [notify]);

  useEffect(() => {
    load();
  }, [load]);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const openNew = () => {
    setEditingId(null);
    setForm({ ...EMPTY_BOOK, authorId: authors[0]?.id || "" });
  };

  const openEdit = (book) => {
    setEditingId(book.id);
    setForm({ ...EMPTY_BOOK, ...book, description: book.description || "", coverImage: book.coverImage || "" });
    window.scrollTo(0, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/books/${editingId}`, form);
        notify("success", `"${form.title}" was updated.`);
      } else {
        await api.post("/books", form);
        notify("success", `"${form.title}" was added to the catalog.`);
      }
      setForm(null);
      await Promise.all([load(), onCatalogChanged()]);
    } catch (err) {
      notify("danger", err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (book) => {
    if (!window.confirm(`Delete "${book.title}"? Its reservations and comments will be deleted too.`)) return;
    try {
      await api.delete(`/books/${book.id}`);
      notify("success", `"${book.title}" was deleted.`);
      await Promise.all([load(), onCatalogChanged()]);
    } catch (err) {
      notify("danger", err.message);
    }
  };

  const shown = books.filter((b) =>
    `${b.title} ${b.authorName} ${b.genre}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      {form && (
        <div className="card border-0 shadow-sm rounded-3 p-4 mb-4">
          <h5 className="fw-bold mb-3">{editingId ? "Edit Book" : "Add New Book"}</h5>
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold" htmlFor="book-title">Title</label>
              <input id="book-title" className="form-control" value={form.title} onChange={update("title")} required />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold" htmlFor="book-author">Author</label>
              <select id="book-author" className="form-select" value={form.authorId} onChange={update("authorId")} required>
                <option value="" disabled>Choose an author</option>
                {authors.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label small fw-semibold" htmlFor="book-genre">Genre</label>
              <input id="book-genre" className="form-control" value={form.genre || ""} onChange={update("genre")} />
            </div>
            <div className="col-6 col-md-2">
              <label className="form-label small fw-semibold" htmlFor="book-rating">Rating (0–5)</label>
              <input id="book-rating" type="number" step="0.1" min="0" max="5" className="form-control" value={form.rating} onChange={update("rating")} />
            </div>
            <div className="col-6 col-md-2">
              <label className="form-label small fw-semibold" htmlFor="book-pages">Pages</label>
              <input id="book-pages" type="number" min="1" className="form-control" value={form.pages || ""} onChange={update("pages")} />
            </div>
            <div className="col-6 col-md-2">
              <label className="form-label small fw-semibold" htmlFor="book-year">Year</label>
              <input id="book-year" type="number" className="form-control" value={form.publishedYear || ""} onChange={update("publishedYear")} />
            </div>
            <div className="col-6 col-md-3">
              <label className="form-label small fw-semibold" htmlFor="book-copies">Available Copies</label>
              <input id="book-copies" type="number" min="0" className="form-control" value={form.availableCopies} onChange={update("availableCopies")} required />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold" htmlFor="book-cover">Cover Image URL</label>
              <input id="book-cover" type="url" className="form-control" placeholder="https://..." value={form.coverImage} onChange={update("coverImage")} />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold" htmlFor="book-desc">Description</label>
              <textarea id="book-desc" rows="3" className="form-control" value={form.description} onChange={update("description")}></textarea>
            </div>
            <div className="col-12 d-flex gap-2">
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : editingId ? "Save Changes" : "Add Book"}</button>
              <button type="button" className="btn btn-outline-secondary" onClick={() => setForm(null)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <input className="form-control" style={{ maxWidth: "320px" }} placeholder="Search books..." value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search books" />
        {!form && (
          <button className="btn btn-primary" onClick={openNew}>
            <i className="bi bi-plus-lg me-1"></i>Add Book
          </button>
        )}
      </div>

      <div className="table-responsive bg-white border rounded-3 shadow-sm">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-light">
            <tr>
              <th>Book</th>
              <th>Author</th>
              <th>Genre</th>
              <th className="text-center">Rating</th>
              <th className="text-center">Copies</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((b) => (
              <tr key={b.id}>
                <td>
                  <div className="d-flex align-items-center gap-2">
                    {b.coverImage && <img src={b.coverImage} alt="" style={{ width: "36px", height: "48px", objectFit: "cover" }} className="rounded" />}
                    <span className="fw-semibold">{b.title}</span>
                  </div>
                </td>
                <td>{b.authorName}</td>
                <td>{b.genre}</td>
                <td className="text-center">{b.rating}</td>
                <td className="text-center">
                  <span className={`badge ${b.availableCopies > 0 ? "bg-success" : "bg-danger"}`}>{b.availableCopies}</span>
                </td>
                <td className="text-end text-nowrap">
                  <button className="btn btn-outline-primary btn-sm me-1" onClick={() => openEdit(b)} aria-label={`Edit ${b.title}`}>
                    <i className="bi bi-pencil"></i>
                  </button>
                  <button className="btn btn-outline-danger btn-sm" onClick={() => handleDelete(b)} aria-label={`Delete ${b.title}`}>
                    <i className="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
            ))}
            {shown.length === 0 && (
              <tr><td colSpan="6" className="text-center text-muted py-4">No books found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default BooksManager;
