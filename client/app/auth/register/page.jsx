"use client";

import Link from "next/link";
import { useRef } from "react";
import "../auth.css";
import { useRegister } from "@/hooks/useRegister";

export default function SignInPage() {
  const username = useRef("");
  const password = useRef("");
  const { register, isLoading, error } = useRegister();

  async function handleSubmit(e) {
    e.preventDefault();

    const success = await register(username.current, password.current);

    // if user successfully registered, redirect to the home page
    if (success) {
      // Redirect to the home page after successful registration
      window.location.href = "/auth/login";
    }
  }

  return (
    <main className="auth">
      <div className="auth__container">
        <form onSubmit={handleSubmit} className="auth__form">
          <div>
            <label htmlFor="username">Username</label>
            <input
              type="text"
              name="username"
              placeholder="e.g. asdf"
              required
              onChange={(e) => (username.current = e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="password">Password</label>
            <input
              type="password"
              name="password"
              placeholder="••••••••"
              required
              onChange={(e) => (password.current = e.target.value)}
            />
          </div>
          <button
            disabled={isLoading}
            type="submit"
            className="minimalist-button"
          >
            Register!
          </button>
          <div className="auth__register">
            <p>Already have an account?</p>
            <Link href="/auth/login">Sign in here</Link>
          </div>
          {error && <div className="error">{error}</div>}
        </form>
      </div>
    </main>
  );
}
