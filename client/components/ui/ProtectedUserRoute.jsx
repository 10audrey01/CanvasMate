"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthContext } from "@/hooks/useAuthContext";

// This component is used to protect routes that require authentication to be accessed
// such as task/page.jsx or calendar/page.jsx
export default function ProtectedRoute({ children }) {
    const { user, loading } = useAuthContext(); 
    const router = useRouter();
  
    // Redirect to login page if user is unauthenticated and the user is not currently being authenticated (!loading)
    useEffect(() => {
      if (!loading && user === null) {
        router.push("/auth/login");
      }
    }, [user, loading, router]);
  
    if (loading) return null; // Don't render anything while loading
    if (user === null) return null; // Don't render if unauthenticated
  
    return <>{children}</>;
  }