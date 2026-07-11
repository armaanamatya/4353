import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { mockUsers, emailTaken } from "../data/mockUsers";
import { validateEmail, validatePassword, validateConfirm } from "../utils/validation";
import "./auth.css";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((err) => ({ ...err, [name]: "" }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = {
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      confirm: validateConfirm(form.password, form.confirm),
    };
    if (!nextErrors.email && emailTaken(form.email)) {
      nextErrors.email = "An account with this email already exists.";
    }
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password || nextErrors.confirm) return;

    // Add to mock store (in-memory) and send to login.
    mockUsers.push({ email: form.email, password: form.password, role: "user" });
    navigate("/login");
  }

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <h1>QueueSmart</h1>
        <h2>Create your account</h2>

        <label htmlFor="email">Email (used as username)</label>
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
          placeholder="At least 8 characters"
        />
        {errors.password && <span className="field-error">{errors.password}</span>}

        <label htmlFor="confirm">Confirm password</label>
        <input
          id="confirm"
          name="confirm"
          type="password"
          value={form.confirm}
          onChange={handleChange}
          placeholder="Re-enter password"
        />
        {errors.confirm && <span className="field-error">{errors.confirm}</span>}

        <button type="submit">Register</button>
        <p className="auth-alt">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}