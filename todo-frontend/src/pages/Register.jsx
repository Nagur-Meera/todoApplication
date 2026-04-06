import { useState } from "react";
import API from "../api/api";
import { Link, useNavigate } from "react-router-dom";
import { getApiErrorMessage } from "../utils/errors";

export default function Register() {
  const [user, setUser] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setUser((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setError("");

    if (!user.username.trim() || !user.password.trim()) {
      setError("Username and password are required.");
      return;
    }

    if (user.password.trim().length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    try {
      setIsSubmitting(true);
      await API.post("/auth/register", user);
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Registration failed. Try another username."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="page-shell auth-shell">
      <section className="card auth-card">
        <h1>Create account</h1>
        <p className="muted">Set up your profile to start organizing tasks.</p>

        <form onSubmit={handleRegister} className="stack-md">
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
              autoComplete="new-password"
              placeholder="At least 6 characters"
            />
          </label>

          {error ? <p className="message error">{error}</p> : null}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="muted">
          Already registered? <Link to="/">Go to login</Link>
        </p>
      </section>
    </main>
  );
}