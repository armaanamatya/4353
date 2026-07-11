import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { findUser } from "../data/mockUsers";
import { validateEmail, validatePassword } from "../utils/validation";
import "./auth.css";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((err) => ({ ...err, [name]: "" }));
    setAuthError("");
  }

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = {
      email: validateEmail(form.email),
      password: validatePassword(form.password),
    };
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) return;

    const user = findUser(form.email, form.password);
    if (!user) {
      setAuthError("Invalid email or password.");
      return;
    }
    // Mock "session" — front-end only.
    localStorage.setItem("qs_user", JSON.stringify(user));
    navigate(user.role === "admin" ? "/admin" : "/dashboard");
  }

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <h1>QueueSmart</h1>
        <h2>Log in</h2>

        {authError && <div className="auth-banner">{authError}</div>}

        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          placeholder="you@example.com"
        />
        {errors.email && <span className="field-error">{errors.email}</span>}

        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          placeholder="••••••••"
        />
        {errors.password && <span className="field-error">{errors.password}</span>}

        <button type="submit">Log in</button>
        <p className="auth-alt">
          Don’t have an account? <Link to="/register">Register</Link>
        </p>
      </form>
    </div>
  );
}