"use client";

import { usePathname } from "next/navigation";
import NavBar from "@/components/ui/NavBar";

export default function NavBarWrapper({ children }) {
  const pathname = usePathname();
  const hideNavOnRoutes = ["/auth/login", "/auth/register"];
  const shouldShowNavBar = !hideNavOnRoutes.includes(pathname);

  return (
    <main className="min-h-screen flex flex-col bg-gradient-to-br from-blue-400 via-indigo-500 to-purple-600">
      {shouldShowNavBar && <NavBar />}
      {children}
    </main>
  );
}