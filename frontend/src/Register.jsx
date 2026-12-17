
import React, { useState } from "react";
import "./Register.css";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password.trim()) {
      alert("Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      alert("Password must be at least 6 characters.");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (normalizedEmail === "adminbuilsafe@gmail.com") {
      alert("This email is reserved for the Admin account.");
      return;
    }

    let users = [];

    try {
      users = JSON.parse(
        localStorage.getItem("buildsafe_registered_users") || "[]"
      );

      if (!Array.isArray(users)) {
        users = [];
      }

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
      }
    } catch {
      alert("Unable to read saved accounts. Please try again.");
      return;
    }

    const alreadyExists = users.some(
      (user) => user.email?.toLowerCase() === normalizedEmail
    );

    if (alreadyExists) {
      alert("An account with this email already exists.");
      return;
    }

    const newUser = {
      id: Date.now().toString(),
      name: name.trim(),
      email: normalizedEmail,
      password: password,
      role: "user",
      status: "Active",
      createdAt: new Date().toISOString()
    };

    users.push(newUser);

    localStorage.setItem(
      "buildsafe_registered_users",
      JSON.stringify(users)
    );

    localStorage.removeItem("buildsafe_registered_user");

    alert("Registration successful! Please sign in.");

    window.location.href = "/user-login";
  }

  return (
    <div className="register-page">
      <div className="register-left">
        <div className="register-brand">
          <span className="brand-icon">▣</span>
          <div>
            <strong>BuildSafe AI</strong>
            <small>BUILD WITH CONFIDENCE</small>
          </div>
        </div>

        <div className="register-form-container">
          <p className="welcome-text">WELCOME TO BUILDSAFE AI</p>
          <h1>Create your account</h1>
          <p className="form-subtitle">
            Start managing construction safety with clarity.
          </p>

          <form onSubmit={handleSubmit}>
            <label htmlFor="full-name">Full name</label>
            <input
              id="full-name"
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <label htmlFor="work-email">Work email</label>
            <input
              id="work-email"
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />

            <button className="register-submit" type="submit">
              Create account <span>→</span>
            </button>
          </form>

          <p className="signin-text">
            Already have an account?{" "}
            <a href="/login">Sign in</a>
          </p>

          <p className="privacy-text">
            BuildSafe AI - Construction Safety Management System
          </p>
        </div>
      </div>

      <div className="register-right">
        <div className="safety-icon">♧</div>

        <h2>
          Safety at every
          <br />
          <span>decision point.</span>
        </h2>

        <p className="safety-description">
          Connect hazard detection, workforce protection,
          compliance and leadership visibility in one
          collaborative platform.
        </p>

        <div className="feature-grid">
          <div className="feature-card">
            <strong>05</strong>
            <span>Specialized agents</span>
          </div>
          <div className="feature-card">
            <strong>360°</strong>
            <span>Site visibility</span>
          </div>
          <div className="feature-card">
            <strong>24/7</strong>
            <span>Safety monitoring</span>
          </div>
          <div className="feature-card">
            <strong>100%</strong>
            <span>Actionable insights</span>
          </div>
        </div>
      </div>
    </div>
  );
}
