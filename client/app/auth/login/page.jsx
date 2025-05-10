"use client";
import Link from "next/link";
import { useRef } from "react";
import "../auth.css";
import { useLogin } from "@/hooks/useLogin";
import { useAuthContext } from "@/hooks/useAuthContext";

export default function SignInPage() {
  const username = useRef("");
  const password = useRef("");
  const canvasToken = useRef("");
  const { login, isLoading, error } = useLogin();
  const { dispatch } = useAuthContext();

  async function handleSubmit(e) {
    e.preventDefault();

    const success = await login(
      username.current,
      password.current,
      canvasToken.current,
      dispatch
    );

    // if user successfully logged in, redirect to the home page
    if (success) {
      // Redirect to the home page after successful login
      window.location.href = "/";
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
          <div>
            <label htmlFor="canvasToken">Canvas Access Token</label>
            <input
              type="password"
              name="canvasToken"
              placeholder="••••••••"
              required
              onChange={(e) => (canvasToken.current = e.target.value)}
            />
          </div>
          <button
            disabled={isLoading}
            type="submit"
            className="minimalist-button"
          >
            Sign In
          </button>
          <div className="auth__register">
            <p>Don&apos;t have an account?</p>
            <Link href="/auth/register">Register here</Link>
          </div>
          {error && <div className="error">{error}</div>}
        </form>
      </div>
    </main>
  );
}
