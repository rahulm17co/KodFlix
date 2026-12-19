import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../services/api";

export default function ProtectedRoute({ children, setUser }) {
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let active = true;

    api
      .get("/api/auth/verify")
      .then((res) => {
        if (!active) return;
        setUser(res.data.user);
        setStatus("ok");
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setStatus("denied");
      });

    return () => {
      active = false;
    };
  }, [setUser]);

  if (status === "loading") {
    return <div className="screen-loader">Loading Kodflix</div>;
  }

  if (status === "denied") {
    return <Navigate to="/login" replace />;
  }

  return children;
}
