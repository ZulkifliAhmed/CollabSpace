
import "./Auth.css";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserRound, Mail, Lock } from "lucide-react";
import {
  postmanDemoUsers,
  registerExample,
} from "../../data/postmanExamples/postmanData";

function Auth({ signup = false }) {
  const go = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [message, setMessage] = useState("");

  const getLocalUsers = () => {
    try {
      return JSON.parse(
        localStorage.getItem("collabspace_demo_users") || "[]"
      );
    } catch {
      return [];
    }
  };

  const getSampleUsers = () => [
    ...postmanDemoUsers,
    ...(registerExample.email && registerExample.password
      ? [{ ...registerExample, role: "Team Member" }]
      : []),
  ];

  const submit = (e) => {
    e.preventDefault();

    const users = getLocalUsers();
    const sampleUsers = getSampleUsers();

    // Sign Up
    if (signup) {
      if (password !== confirmPassword) {
        setMessage("Passwords do not match.");
        return;
      }

      const emailExists =
        users.some((user) => user.email === email) ||
        sampleUsers.some((user) => user.email === email);

      if (emailExists) {
        setMessage("An account with this email already exists.");
        return;
      }

      users.push({ name, email, password });

      localStorage.setItem(
        "collabspace_demo_users",
        JSON.stringify(users)
      );

      setMessage("Account created. You can now sign in.");
      go("/signin");
      return;
    }

    // Sign In
    const user = [...sampleUsers, ...users].find(
      (item) => item.email === email && item.password === password
    );

    if (!user) {
      setMessage(
        "Email or password is incorrect. You can use a Postman demo account or create an account."
      );
      return;
    }

    // Create Session
    const session = JSON.stringify({
      name: user.name,
      email: user.email,
      role: user.role,
      remember,
    });

    if (remember) {
      localStorage.setItem("collabspace_demo_session", session);
      sessionStorage.removeItem("collabspace_demo_session");
    } else {
      sessionStorage.setItem("collabspace_demo_session", session);
      localStorage.removeItem("collabspace_demo_session");
    }

    go("/");
  };

  const switchAuth = () => {
    go(signup ? "/signin" : "/signup");
  };

  return (
    <main className={`auth-page ${signup ? "auth-signup" : "auth-signin"}`}>
      {/* Top Bar */}
      <header className="auth-topbar">
        <div className="auth-brand">Collabspace</div>

        <div className="auth-language-wrapper">
          <select className="auth-language" defaultValue="en">
            <option value="en">English</option>
            <option value="ar">عربي</option>
          </select>
        </div>
      </header>

      {/* Auth Card */}
      <section className="auth-card" aria-labelledby="auth-heading">
        <h1 id="auth-heading">{signup ? "Sign Up" : "Sign In"}</h1>

        <p className="auth-subtitle">
          {signup
            ? "Connect with every application!"
            : "Welcome back, you’ve been missed!"}
        </p>

        <form onSubmit={submit}>
          {/* Google Button */}
          <button type="button" className="auth-google">
            <span className="google-mark" aria-hidden="true">
              G
            </span>
            Sign With Google
          </button>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          {/* Full Name - Sign Up Only */}
          {signup && (
            <label className="auth-field">
              <span className="auth-field-label">Full Name</span>
              <UserRound size={19} />

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                autoComplete="name"
                required
              />
            </label>
          )}

          {/* Email */}
          <label className="auth-field">
            <span className="auth-field-label">Email</span>
            <Mail size={19} />

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your Email"
              autoComplete="email"
              required
            />
          </label>

          {/* Password */}
          <label className="auth-field">
            <span className="auth-field-label">Password</span>
            <Lock size={19} />

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              minLength={6}
              autoComplete={signup ? "new-password" : "current-password"}
              required
            />
          </label>

          {/* Confirm Password - Sign Up Only */}
          {signup && (
            <label className="auth-field">
              <span className="auth-field-label">Confirm Password</span>
              <Lock size={19} />

              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm Password"
                minLength={6}
                autoComplete="new-password"
                required
              />
            </label>
          )}

          {/* Login Options - Sign In Only */}
          {!signup && (
            <div className="auth-options">
              <label className="auth-remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <span>Remember Me</span>
              </label>

              <button
                type="button"
                className="auth-forgot"
                onClick={() =>
                  setMessage(
                    "Password recovery requires an email service integration."
                  )
                }
              >
                Forget Password?
              </button>
            </div>
          )}

          {/* Submit */}
          <button className="auth-submit" type="submit">
            {signup ? "Sign up" : "Log in"}
          </button>

          {/* Feedback */}
          {message && (
            <small className="auth-message" role="status">
              {message}
            </small>
          )}
        </form>

        {/* Switch Auth Mode */}
        <p className="auth-switch">
          {signup ? "Already have an account?" : "Don’t have an account yet?"}

          <button type="button" onClick={switchAuth}>
            {signup ? "Sign In" : "Sign Up"}
          </button>
        </p>
      </section>
    </main>
  );
}

export default Auth;
