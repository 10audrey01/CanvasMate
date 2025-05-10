"use client";

import { useAuthContext } from "@/hooks/useAuthContext";
import { useEffect, useState } from "react";
import ProtectedUserRoute from "@/components/ui/ProtectedUserRoute";
import { FaUser } from "react-icons/fa";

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
      <div className="p-8 min-h-screen flex flex-col justify-center items-center">
        <div className="text-white w-full max-w-2xl p-6 rounded-2xl shadow-lg bg-white/20">
          <h1 className="text-4xl font-bold mb-6 text-center">
            <FaUser className="inline mr-2 text-3xl" />
            My Profile
          </h1>
          {error && <p className="text-red-400 text-center">{error}</p>}
          {userInfo ? (
            <div className="bg-white/30 p-8 rounded-lg shadow-md text-white space-y-6">
              {/* Profile Picture Section */}
              <div className="flex justify-center mb-6">
                {/* Avatar with fallback icon */}
                {userInfo.profilePicture ? (
                  <img
                    src={userInfo.profilePicture}
                    alt="Profile Picture"
                    className="w-32 h-32 rounded-full object-cover border-4 border-white"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-gray-500 flex justify-center items-center text-white">
                    <FaUser size={40} />
                  </div>
                )}
              </div>

              <div className="text-lg space-y-2">
                <p>
                  <strong>Username:</strong> {userInfo.username}
                </p>
                <p>
                  <strong>User ID:</strong> {userInfo.id}
                </p>
                {/* Add more fields as needed */}
              </div>
            </div>
          ) : (
            !error && (
              <p className="text-center text-lg animate-pulse">
                Loading user data...
              </p>
            )
          )}
        </div>
      </div>
    </ProtectedUserRoute>
  );
}
