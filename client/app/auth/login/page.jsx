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

  //Handle form submission when user clicks sign in button
  async function handleSubmit(e) {
    e.preventDefault(); //Prevents default form submission
    setIsLoading(true);

    //Attempts to log user in using provided credentials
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
      {" "}
      {/* Main container for authentication form */}
      <form onSubmit={handleSubmit} className="auth__form">
        {/* Username Input Field */}
        <div>
          <label htmlFor="username">Username</label>
          <input
            type="text"
            id="username" //Associates label with input field
            name="username"
            placeholder="Your username"
            required
            onChange={(e) => (username.current = e.target.value)} //Update username ref when user types
          />
        </div>
        {/* Password Input Field */}
        <div>
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            name="password" //Associates label with input field
            placeholder="Your password"
            required //Makes password field required
            onChange={(e) => (password.current = e.target.value)} //Updates password ref when user types
          />
        </div>
        {/* Canvas Access token input field */}
        <div>
          <label htmlFor="canvasToken">Canvas Access Token</label>
          <input
            type="password"
            id="canvasToken"
            name="canvasToken"
            placeholder="••••••••" //Placeholder showing masked password for privacy
            required //access token is a required field
            onChange={(e) => (canvasToken.current = e.target.value)} //Updates canvas token ref when user types
          />
        </div>
        {/* Submit button for the form */}
        <button
          disabled={isLoading} //Disable button if login is in progress
          type="submit"
          className="bg-indigo-500 rounded-xl mt-4 p-2 hover:bg-indigo-600 transition-colors duration-300 flex items-center justify-center"
        >
          {/* Conditionally render the cliploader while loading or sign in text */}
          {isLoading ? (
            <ClipLoader size={20} color="white" data-testid="clip-loader" />
          ) : (
            "Sign In"
          )}
        </button>
        {/* Link to registration page for users with no account*/}
        <span className="auth__register">
          Don&apos;t have an account?{" "}
          <Link href="/auth/register" className="hover:text-blue-500 underline">
            Register here
          </Link>
        </span>
        {/* Error handling */}
        {error && <div className="error">{error}</div>}
      </form>
    </main>
  );
}
