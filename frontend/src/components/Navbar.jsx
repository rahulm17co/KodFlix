import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const LINKS = [
  { id: "home", label: "Home" },
  { id: "tv", label: "TV Shows" },
  { id: "movies", label: "Movies" },
  { id: "mylist", label: "My List" },
];

export default function Navbar({ user, setUser }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  function scrollToSection(id) {
    if (id === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleLogout() {
    setBusy(true);
    try {
      await api.post("/api/auth/logout");
    } catch {
      // Leave the session screen even if the API is already unreachable.
    } finally {
      setUser(null);
      navigate("/login", { replace: true });
    }
  }

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <button type="button" className="navbar__logo" onClick={() => scrollToSection("home")}>
          KODFLIX
        </button>
        <nav className="navbar__links" aria-label="Browse">
          {LINKS.map((link) => (
            <button key={link.id} type="button" onClick={() => scrollToSection(link.id)}>
              {link.label}
            </button>
          ))}
        </nav>
        <div className="navbar__account">
          <span className="navbar__greeting">Hi, {user?.username || "there"}</span>
          <button type="button" className="navbar__logout" onClick={handleLogout} disabled={busy}>
            {busy ? "Signing out" : "Logout"}
          </button>
        </div>
      </div>
    </header>
  );
}
