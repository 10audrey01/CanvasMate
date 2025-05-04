"use client";

import { useAuthContext } from "@/hooks/useAuthContext";
import { useEffect, useState } from "react";
import ProtectedUserRoute from "@/components/ui/ProtectedUserRoute";

export default function ProfilePage() {
  const { user } = useAuthContext();
  const [userInfo, setUserInfo] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const response = await fetch("http://localhost:8080/api/users/me", {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.message || "Failed to fetch user");
        }

        const data = await response.json();
        setUserInfo(data);
      } catch (err) {
        setError(err.message);
      }
    };

    if (user) fetchUserInfo();
  }, [user]);

  return (
    <ProtectedUserRoute>
      <div className="p-6 text-white">
        <h1 className="text-3xl font-semibold mb-4">My Profile</h1>
        {error && <p className="text-red-400">{error}</p>}
        {userInfo ? (
          <div className="bg-white/20 p-6 rounded-xl w-fit">
            <p>
              <strong>Username:</strong> {userInfo.username}
            </p>
            <p>
              <strong>User ID:</strong> {userInfo.id}
            </p>
            {/* Add more fields as needed */}
          </div>
        ) : (
          !error && <p>Loading user data...</p>
        )}
      </div>
    </ProtectedUserRoute>
  );
}
