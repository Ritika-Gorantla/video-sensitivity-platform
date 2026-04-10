import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { api } from "../api/client";
import { AuthShell } from "../components/AuthShell";
import { useAuth } from "../context/AuthContext";

const initialState = {
  fullName: "",
  email: "",
  password: "",
  organizationName: "",
  organizationId: ""
};

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState(initialState);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const onSubmit = async (event) => {
    event.preventDefault();
    try {
      const { data } = await api.post("/auth/register", form);
      const loginPayload = {
        organizationId: data.user.organizationId,
        email: form.email,
        password: form.password
      };

      try {
        const loginResponse = await api.post("/auth/login", loginPayload);
        login(loginResponse.data);
        navigate("/");
        return;
      } catch {
        window.sessionStorage.setItem("video-platform-last-login", JSON.stringify(loginPayload));
      }

      setMessage(`Account created. Use organisation ID ${data.user.organizationId} to sign in.`);
      setError("");
      navigate("/login");
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Registration failed");
      setMessage("");
    }
  };

  return (
    <AuthShell
      title="Create an organisation or join one"
      subtitle="Leave organisation ID empty to create a new tenant and become its first admin."
      footer={
        <span>
          Already registered? <Link to="/login">Back to login</Link>
        </span>
      }
    >
      <form className="stack" onSubmit={onSubmit}>
        <input
          placeholder="Full name"
          value={form.fullName}
          onChange={(event) => setForm((current) => ({ ...current, fullName: event.target.value }))}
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
        <input
          placeholder="Organisation name (for new tenant)"
          value={form.organizationName}
          onChange={(event) => setForm((current) => ({ ...current, organizationName: event.target.value }))}
        />
        <input
          placeholder="Organisation ID (to join an existing tenant)"
          value={form.organizationId}
          onChange={(event) => setForm((current) => ({ ...current, organizationId: event.target.value }))}
        />
        <button className="primary-button" type="submit">
          Create account
        </button>
        {message ? <p className="success-text">{message}</p> : null}
        {error ? <p className="error-text">{error}</p> : null}
      </form>
    </AuthShell>
  );
};
