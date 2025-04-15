"use client";

import Link from "next/link";
import { useRef } from "react";
import "../auth.css";
import { useRegister } from "@/hooks/useRegister";
import { useAuthContext } from "@/hooks/useAuthContext";
import { useRouter } from "next/navigation"; //

export default function SignInPage() {
  const username = useRef("");
  const password = useRef("");
  const { register, isLoading, error } = useRegister();
  const { dispatch } = useAuthContext();
  const router = useRouter();
  

  async function handleSubmit(e) {
    e.preventDefault();

    await register(username.current, password.current, dispatch);
    // if user successfully registered, redirect to the login page
    // if (!error) {
    //   router.push("/auth/login");
    // }
  }

  return (
    <main className="auth">
      <h1>Register In</h1>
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
        <button disabled={isLoading} type="submit">
          Sign In
        </button>
        <span className="auth__register">
          Already have an account? <Link href="/auth/signin">Sign in here</Link>
        </span>
        {error && <div className="error">{error}</div>}
      </form>
    </main>
  );
}
