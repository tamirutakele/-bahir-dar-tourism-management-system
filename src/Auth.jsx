import { useState } from "react";
import "./portal.css";
import Tilt from "./Tilt";

const API = "http://localhost:8000";

export default function Auth({ onLogin, onBack }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ full_name: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch(
        `${API}/${mode === "login" ? "login" : "register"}.php`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "Something went wrong.");
      } else {
        onLogin(data);
      }
    } catch {
      setMessage("Cannot reach the server. Is PHP running on port 8000?");
    }
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <Tilt tag="form" className="auth-card" onSubmit={submit} max={5}>
        <div className="auth-brand">✦ BAHIR DAR TOURISM</div>
        <h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2>
        <p className="auth-sub">
          {mode === "login"
            ? "Log in to explore destinations and book your tour."
            : "Register to start booking tours around Bahir Dar."}
        </p>

        {mode === "register" && (
          <label className="auth-field">
            <span>Full name</span>
            <input
              name="full_name"
              value={form.full_name}
              onChange={change}
              placeholder="Your full name"
              required
            />
          </label>
        )}

        <label className="auth-field">
          <span>Email</span>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={change}
            placeholder="you@example.com"
            required
          />
        </label>

        <label className="auth-field">
          <span>Password</span>
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={change}
            placeholder="At least 6 characters"
            required
          />
        </label>

        <button className="auth-btn" type="submit" disabled={loading}>
          {loading ? "Please wait..." : mode === "login" ? "Log in" : "Register"}
        </button>

        {message && <div className="auth-error">{message}</div>}

        <button
          type="button"
          className="auth-switch"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setMessage("");
          }}
        >
          {mode === "login"
            ? "New here? Create an account"
            : "Already have an account? Log in"}
        </button>

        <button type="button" className="auth-back" onClick={onBack}>
          ← Back to home
        </button>
      </Tilt>
    </div>
  );
}