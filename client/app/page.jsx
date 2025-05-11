"use client";

import { useAuthContext } from "@/hooks/useAuthContext";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import ProtectedUserRoute from "@/components/ui/ProtectedUserRoute";

export default function Home() {
  const { user } = useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push("/calendar");
    }
  }, [user]);

  return <ProtectedUserRoute />;
}
