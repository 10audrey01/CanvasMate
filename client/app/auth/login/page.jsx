"use client";
import Link from "next/link";
import { useRef } from "react";
import "../auth.css";
import { useLogin } from "@/hooks/useLogin";
import { useAuthContext } from "@/hooks/useAuthContext";
import { ClipLoader } from "react-spinners";

export default function SignInPage() {
  const username = useRef("");
  const password = useRef("");
  const canvasToken = useRef("");
  const { login, isLoading, setIsLoading, error } = useLogin();
  const { dispatch } = useAuthContext();

  async function handleSubmit(e) {
    e.preventDefault();
    setIsLoading(true);

    const success = await login(
      username.current,
      password.current,
      canvasToken.current,
      dispatch
    );

    // if user successfully logged in, redirect to the calendar page
    if (success) {
      setIsLoading(false);
      // Redirect to the calendar page after successful login
      window.location.href = "/calendar";
    }
  }

  return (
    <main className="auth">
      <form onSubmit={handleSubmit} className="auth__form">
        <div>
          <label htmlFor="username">Username</label>
          <input
            type="text"
            id="username"
            name="username"
            placeholder="Your username"
            required
            onChange={(e) => (username.current = e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            name="password"
            placeholder="Your password"
            required
            onChange={(e) => (password.current = e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="canvasToken">Canvas Access Token</label>
          <input
            type="password"
            id="canvasToken"
            name="canvasToken"
            placeholder="••••••••"
            required
            onChange={(e) => (canvasToken.current = e.target.value)}
          />
        </div>
        <button
          disabled={isLoading}
          type="submit"
          className="bg-indigo-500 rounded-xl mt-4 p-2 hover:bg-indigo-600 transition-colors duration-300 flex items-center justify-center"
        >
          {isLoading ? <ClipLoader size={20} color="white" data-testid="clip-loader" /> : "Sign In"}
        </button>
        <span className="auth__register">
          Don&apos;t have an account?{" "}
          <Link href="/auth/register" className="hover:text-blue-500 underline">
            Register here
          </Link>
        </span>
        {error && <div className="error">{error}</div>}
      </form>
    </main>
  );
}
