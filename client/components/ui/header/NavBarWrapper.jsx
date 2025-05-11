"use client";

import { usePathname } from "next/navigation";
import NavBar from "@/components/ui/header/NavBar";

export default function NavBarWrapper({ children }) {
  const pathname = usePathname();
  const hideNavOnRoutes = ["/auth/login", "/auth/register"];
  const shouldShowNavBar = !hideNavOnRoutes.includes(pathname);

  return (
    <main className="min-h-screen flex flex-col">
      {shouldShowNavBar && <NavBar />}
      {children}
    </main>
  );
}
