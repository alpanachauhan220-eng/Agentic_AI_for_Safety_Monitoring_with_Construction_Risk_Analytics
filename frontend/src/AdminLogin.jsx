
import React, { useState } from "react";
import "./Register.css";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    if (
      email.trim().toLowerCase() === "adminbuilsafe@gmail.com" &&
      password === "Admin@123"
    ) {
      localStorage.setItem("buildsafe_user_role", "admin");
      localStorage.setItem("profileUsername", "Admin");
      localStorage.setItem("profileName", "Admin");
      localStorage.setItem("profileEmail", "adminbuilsafe@gmail.com");

      window.location.href = "/";
    } else {
      alert("Invalid Admin email or password.");
    }
  }

  return (
    <div className="register-page">
      <div className="register-left">
        <div className="register-brand">
          <span className="brand-icon">▣</span>
          <div>
            <strong>BuildSafe AI</strong>
            <small>ADMINISTRATION PORTAL</small>
          </div>
        </div>

        <div className="register-form-container">
          <p className="welcome-text">ADMINISTRATOR ACCESS</p>
          <h1>Admin Login</h1>
          <p className="form-subtitle">
            Sign in to manage your construction safety platform.
          </p>

          <form onSubmit={handleSubmit}>
            <label>Admin email</label>
            <input
              type="email"
              placeholder="Enter admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter admin password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button className="register-submit" type="submit">
              Admin Sign In →
            </button>
          </form>

          <p className="signin-text">
            <a href="/login">← Back to login selection</a>
          </p>
        </div>
      </div>

      <div className="register-right">
        <div className="safety-icon">♧</div>
        <h2>Manage safety at every <span>level.</span></h2>
        <p className="safety-description">
          Monitor projects, manage agents, review compliance
          and oversee construction safety operations.
        </p>
      </div>
    </div>
  );
}
