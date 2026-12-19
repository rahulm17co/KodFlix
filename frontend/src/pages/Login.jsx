import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../services/api";
import "../styles/Auth.css";

export default function Login({ onAuth }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.notice || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get("/api/auth/verify")
      .then((res) => {
        if (!active) return;
        onAuth(res.data.user);
        navigate("/", { replace: true });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [navigate, onAuth]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const { data } = await api.post("/api/auth/login", { email, password });
      onAuth(data.user);
      navigate("/", { replace: true });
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
        <h1>Sign in</h1>
        <p className="auth-lead">Watch the catalog you saved, then pick up a new row.</p>
        {notice && <p className="auth-notice">{notice}</p>}
        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}
        <label>
          Email or username
          <input
            type="text"
            name="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        <button className="auth-submit" type="submit" disabled={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
        <p className="auth-switch">
          New to Kodflix? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </main>
  );
}
