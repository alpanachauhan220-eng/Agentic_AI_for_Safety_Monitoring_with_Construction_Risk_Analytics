
import React from "react";
import "./Register.css";

export default function Login() {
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

          <h1>Choose Your Login</h1>

          <p className="form-subtitle">
            Select your account type to access your dashboard.
          </p>

          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "16px",
            marginTop: "35px"
          }}>
            <a
              href="/admin-login"
              style={{
                textDecoration: "none",
                color: "#172b4d",
                border: "1px solid #dce4f2",
                borderRadius: "14px",
                padding: "25px 12px",
                textAlign: "center",
                background: "#f7f9ff",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "14px"
              }}
            >
              <span style={{ fontSize: "36px" }}>🛡️</span>
              <strong style={{ fontSize: "18px" }}>Admin Login</strong>
              <span style={{ fontSize: "12px", color: "#64748b" }}>
                Administration Portal
              </span>
              <span style={{
                background: "#4e70e8",
                color: "white",
                padding: "10px 16px",
                borderRadius: "7px",
                fontSize: "13px"
              }}>
                Continue →
              </span>
            </a>

            <a
              href="/user-login"
              style={{
                textDecoration: "none",
                color: "#172b4d",
                border: "1px solid #dce4f2",
                borderRadius: "14px",
                padding: "25px 12px",
                textAlign: "center",
                background: "#f7f9ff",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "14px"
              }}
            >
              <span style={{ fontSize: "36px" }}>👤</span>
              <strong style={{ fontSize: "18px" }}>User Login</strong>
              <span style={{ fontSize: "12px", color: "#64748b" }}>
                User Workspace
              </span>
              <span style={{
                background: "#16a36a",
                color: "white",
                padding: "10px 16px",
                borderRadius: "7px",
                fontSize: "13px"
              }}>
                Continue →
              </span>
            </a>
          </div>

          <p className="signin-text" style={{ marginTop: "30px" }}>
            New user? <a href="/register">Create account</a>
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
          Monitor construction risks, protect workers and
          manage safety operations in one platform.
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
