import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { api } from "../api/client";
import { AuthShell } from "../components/AuthShell";
import { useAuth } from "../context/AuthContext";

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ organizationId: "", email: "", password: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    const raw = window.sessionStorage.getItem("video-platform-last-login");
    if (!raw) {
      return;
    }

    try {
      const saved = JSON.parse(raw);
      setForm((current) => ({ ...current, ...saved }));
    } catch {
      window.sessionStorage.removeItem("video-platform-last-login");
    }
  }, []);

  const onSubmit = async (event) => {
    event.preventDefault();
    try {
      const { data } = await api.post("/auth/login", form);
      login(data);
      window.sessionStorage.removeItem("video-platform-last-login");
      navigate("/");
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Login failed");
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in with your organisation ID to access your isolated media workspace."
      footer={
        <span>
          Need an account? <Link to="/register">Create one</Link>
        </span>
      }
    >
      <form className="stack" onSubmit={onSubmit}>
        <input
          placeholder="Organisation ID"
          value={form.organizationId}
          onChange={(event) => setForm((current) => ({ ...current, organizationId: event.target.value }))}
        />
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
        />
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
        />
        <button className="primary-button" type="submit">
          Sign in
        </button>
        {error ? <p className="error-text">{error}</p> : null}
      </form>
    </AuthShell>
  );
};
