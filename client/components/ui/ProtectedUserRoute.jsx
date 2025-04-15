"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthContext } from "@/hooks/useAuthContext";

// This component is used to protect routes that require authentication
// An example of its usage is in client/app/page.jsx
export default function ProtectedRoute({ children }) {
    const { user, loading } = useAuthContext(); // get loading
    const router = useRouter();
  
    useEffect(() => {
      if (!loading && user === null) {
        router.push("/auth/login");
      }
    }, [user, loading, router]);
  
    if (loading) return null; // Don't render anything while loading
    if (user === null) return null; // Don't render if unauthenticated
  
    return <>{children}</>;
  }