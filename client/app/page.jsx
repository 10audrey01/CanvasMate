"use client";

import { useState } from "react";
import { useAuthContext } from "@/hooks/useAuthContext";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import ProtectedUserRoute from "@/components/ui/ProtectedUserRoute";

export default function Home() {
  const { user } = useAuthContext();
  const [userInfo, setUserInfo] = useState(null);
  const [error, setError] = useState("");
  const router = useRouter();

  // Getting user data and displaying it
  useEffect(() => {
    const fetchUserInfo = async () => {
      const response = await fetch(`http://localhost:8080/api/users/me`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`, // use the jwt token from the user object
        },
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to fetch user");
      }

      const data = await response.json();
      setUserInfo(data);
    };

    if (user) {
      fetchUserInfo();
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      router.push("/calendar");
    }
  }, [user]);

  return (
    <ProtectedUserRoute>
      <div>
        <div className="flex-1 p-6 flex flex-col">
          {/* Main content area */}
          <div className="flex-1 flex items-center justify-center">
            <div className="bg-white/20 backdrop-blur-md p-12 rounded-2xl shadow-xl text-center text-white max-w-md w-full">
              <h2 className="text-2xl font-light mb-4">Welcome!</h2>
              <p className="text-white/80 mb-4">
                {" "}
                Redirecting to your calendar
              </p>

              {error && <p className="text-red-400">{error}</p>}

              {userInfo ? (
                <div className="mt-4 text-left">
                  <p>
                    <span className="font-bold">Username:</span>{" "}
                    {userInfo.username}
                  </p>
                  <p>
                    <span className="font-bold">User ID:</span> {userInfo.id}
                  </p>
                </div>
              ) : (
                !error && <p className="text-white/60">Loading user info...</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedUserRoute>
  );
}
