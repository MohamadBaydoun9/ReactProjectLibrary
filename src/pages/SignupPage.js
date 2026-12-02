import React, { useState } from "react";

function SignupPage({ onSignup, setActivePage }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await onSignup(form.name, form.email, form.password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="card border-0 shadow-sm rounded-3 p-4">
            <div className="text-center mb-4">
              <i className="bi bi-person-plus fs-1 text-primary"></i>
              <h2 className="fw-bold mt-2 mb-1">Create Account</h2>
              <p className="text-muted small mb-0">Sign up as a student to start reserving books</p>
            </div>

            {error && (
              <div className="alert alert-danger py-2 small" role="alert">
                <i className="bi bi-exclamation-triangle-fill me-2"></i>{error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold" htmlFor="signup-name">Full Name</label>
                <input id="signup-name" type="text" className="form-control" value={form.name} onChange={update("name")} autoComplete="name" required />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold" htmlFor="signup-email">Email</label>
                <input id="signup-email" type="email" className="form-control" placeholder="student@university.edu" value={form.email} onChange={update("email")} autoComplete="email" required />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-semibold" htmlFor="signup-password">Password</label>
                <input id="signup-password" type="password" className="form-control" minLength={6} value={form.password} onChange={update("password")} autoComplete="new-password" required />
                <div className="form-text">At least 6 characters.</div>
              </div>
              <div className="mb-4">
                <label className="form-label small fw-semibold" htmlFor="signup-confirm">Confirm Password</label>
                <input id="signup-confirm" type="password" className="form-control" value={form.confirm} onChange={update("confirm")} autoComplete="new-password" required />
              </div>
              <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                {loading ? "Creating account..." : "Sign Up"}
              </button>
            </form>

            <p className="text-center small text-muted mt-4 mb-0">
              Already have an account?{" "}
              <button className="btn btn-link p-0 small align-baseline" onClick={() => setActivePage("login")}>
                Log in
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SignupPage;
