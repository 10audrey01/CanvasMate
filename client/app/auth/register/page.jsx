"use client";

import Link from "next/link";
import { useRef } from "react";
import "../auth.css";
import { useRegister } from "@/hooks/useRegister";

export default function SignInPage() {
  const username = useRef("");
  const password = useRef("");
  const { register, isLoading, error } = useRegister();

  //Handle form submission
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
      <form onSubmit={handleSubmit} className="auth__form">
        <div className="flex flex-col gap-2">
          {/* Username input field */}
          <div>
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              name="username"
              required // Ensuring that the username field is required
              onChange={(e) => (username.current = e.target.value)} // Updating the ref value when the user types
            />
          </div>
          {/* Password input field */}
          <div>
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              required //Ensuring the password field is required
              onChange={(e) => (password.current = e.target.value)} //Updating the ref value when the user types
            />
          </div>
          <button
            disabled={isLoading} //Disabling the button if the registration is in progress
            type="submit"
            className="bg-indigo-500 text-white w-full mt-6 rounded-xl p-2 hover:bg-indigo-600 transition-colors duration-300"
          >
            Register {/* Button Text */}
          </button>
        </div>
        {/*Link to login page if user already has an account*/}
        <span className="auth__register">
          Already have an account?{" "}
          <Link href="/auth/login" className="hover:text-blue-500 underline">
            Sign in here
          </Link>
        </span>
        {/*Display an error message if the registration failed*/}
        {error && <div className="error">{error}</div>}
      </form>
    </main>
  );
}
