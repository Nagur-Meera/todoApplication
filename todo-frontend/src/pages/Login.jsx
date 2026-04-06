import { useState } from "react";
import API from "../api/api";
import { Link, useNavigate } from "react-router-dom";
import { setToken } from "../utils/auth";
import { getApiErrorMessage } from "../utils/errors";

export default function Login() {
  const [user, setUser] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setUser((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");

    if (!user.username.trim() || !user.password.trim()) {
      setError("Username and password are required.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await API.post("/auth/login", user);
      setToken(res.data);
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Login failed. Please check your credentials."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="page-shell auth-shell">
      <section className="card auth-card">
        <h1>Welcome back</h1>
        <p className="muted">Sign in to manage your tasks securely.</p>

        <form onSubmit={handleLogin} className="stack-md">
          <label className="field">
            <span>Username</span>
            <input
              name="username"
              value={user.username}
              onChange={handleChange}
              autoComplete="username"
              placeholder="john"
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              value={user.password}
              onChange={handleChange}
              autoComplete="current-password"
              placeholder="Enter your password"
            />
          </label>

          {error ? <p className="message error">{error}</p> : null}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Login"}
          </button>
        </form>

        <p className="muted">
          No account? <Link to="/register">Create one</Link>
        </p>
      </section>
    </main>
  );
}