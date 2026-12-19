import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "../styles/Auth.css";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    phone: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/api/auth/register", {
        username: form.username,
        email: form.email,
        password: form.password,
        phone: form.phone,
      });
      navigate("/login", {
        replace: true,
        state: { notice: "Account created. Sign in to continue." },
      });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to reach Kodflix. Is the API running?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-screen">
      <form className="auth-card" onSubmit={handleSubmit}>
        <p className="auth-logo">KODFLIX</p>
        <h1>Create account</h1>
        <p className="auth-lead">A few details, then the dashboard is yours.</p>
        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}
        <label>
          Username
          <input
            type="text"
            name="username"
            autoComplete="username"
            value={form.username}
            onChange={update}
            minLength={3}
            maxLength={30}
            required
          />
        </label>
        <label>
          Email
          <input
            type="email"
            name="email"
            autoComplete="email"
            value={form.email}
            onChange={update}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            autoComplete="new-password"
            value={form.password}
            onChange={update}
            minLength={6}
            required
          />
        </label>
        <label>
          Phone <span>optional</span>
          <input
            type="tel"
            name="phone"
            autoComplete="tel"
            value={form.phone}
            onChange={update}
          />
        </label>
        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? "Creating account…" : "Create account"}
        </button>
        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </main>
  );
}
