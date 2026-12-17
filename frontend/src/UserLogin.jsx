
import React, { useState } from "react";
import "./Register.css";

export default function UserLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    const enteredEmail = email.trim().toLowerCase();

    let users = [];

    try {
      users = JSON.parse(
        localStorage.getItem("buildsafe_registered_users") || "[]"
      );

      if (!Array.isArray(users)) {
        users = [];
      }

      // Support an account saved using the old single-user system.
      const oldUser = JSON.parse(
        localStorage.getItem("buildsafe_registered_user") || "null"
      );

      if (
        oldUser &&
        oldUser.email &&
        !users.some(
          (user) =>
            user.email?.toLowerCase() === oldUser.email.toLowerCase()
        )
      ) {
        users.push(oldUser);

        localStorage.setItem(
          "buildsafe_registered_users",
          JSON.stringify(users)
        );

        localStorage.removeItem("buildsafe_registered_user");
      }
    } catch {
      alert("Unable to read registered accounts.");
      return;
    }

    const savedUser = users.find(
      (user) =>
        user.email?.toLowerCase() === enteredEmail &&
        user.password === password
    );

    if (!savedUser) {
      alert("Invalid User email or password.");
      return;
    }

    if (savedUser.status === "Inactive") {
      alert("Your account is inactive. Please contact the Admin.");
      return;
    }

    localStorage.setItem("buildsafe_user_role", "user");
    localStorage.setItem("profileUsername", savedUser.name);
    localStorage.setItem("profileName", savedUser.name);
    localStorage.setItem("profileEmail", savedUser.email);

    window.location.href = "/";
  }

  return (
    <div className="register-page">
      <div className="register-left">
        <div className="register-brand">
          <span className="brand-icon">▣</span>
          <div>
            <strong>BuildSafe AI</strong>
            <small>USER PORTAL</small>
          </div>
        </div>

        <div className="register-form-container">
          <p className="welcome-text">WELCOME TO BUILDSAFE AI</p>
          <h1>User Login</h1>
          <p className="form-subtitle">
            Sign in to access your construction safety workspace.
          </p>

          <form onSubmit={handleSubmit}>
            <label htmlFor="user-email">Work email</label>
            <input
              id="user-email"
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label htmlFor="user-password">Password</label>
            <input
              id="user-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button className="register-submit" type="submit">
              User Sign In →
            </button>
          </form>

          <p className="signin-text">
            Don't have an account? <a href="/register">Create account</a>
          </p>

          <p className="signin-text">
            <a href="/login">← Back to login selection</a>
          </p>
        </div>
      </div>

      <div className="register-right">
        <div className="safety-icon">♧</div>
        <h2>
          Safety at every <span>decision point.</span>
        </h2>
        <p className="safety-description">
          Access your workspace, monitor construction risks
          and stay informed about safety operations.
        </p>
      </div>
    </div>
  );
}
