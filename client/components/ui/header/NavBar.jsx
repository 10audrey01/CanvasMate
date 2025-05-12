"use client";

import { useLogout } from "@/hooks/useLogout";
import { useAuthContext } from "@/hooks/useAuthContext";

import { Button } from "@/components/ui/external/button";
import ThemeToggle from "./ThemeToggle";
import { Calendar as CalendarIcon, CheckSquare, LogOut } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/external/dropdown-menu";
import Avatar from "./Avatar";
import ActiveLink from "@/components/ui/header/ActiveLink";

export default function NavBar() {
  const { dispatch, user } = useAuthContext();
  const { logout } = useLogout();

  const handleLogout = () => {
    logout(dispatch);

    // Redirect to the login page after logout
    window.location.href = "/auth/login";
  };

  return (
    <div className="flex flex-col">
      <div className="p-6 flex flex-col h-[13vh]">
        {/* Top navigation area */}
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-2xl font-bold text-white">CanvasMate</h1>

          <div className="flex items-center gap-4">
            <div className="flex items-center text-white">
              {/* Light and dark theme toggle */}
              <ThemeToggle />
              {/* Calendar page navigation */}
              <ActiveLink href="/calendar">
                <CalendarIcon />
                Calendar
              </ActiveLink>
              {/* Tasks page navigation */}
              <ActiveLink href="/task">
                <CheckSquare />
                Tasks
              </ActiveLink>
            </div>

            {/* Profile dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  data-testid="avatar-dropdown-trigger"
                  variant="ghost"
                  className="relative h-10 w-10 rounded-full bg-white/20 hover:bg-white/30"
                >
                  <Avatar username={user ? user.username : "default"}></Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="bg-indigo-600 h-50 w-45 flex flex-col justify-between items-center rounded-lg shadow-lg p-2 text-white"
              >
                {/* Avatar picture and username display */}
                <div className="w-full flex flex-col items-center">
                  <DropdownMenuSeparator className="w-full" />
                  <Avatar
                    username={user ? user.username : "default"}
                    size={50}
                    className="mb-2"
                  />

                  {user && (
                    <p className="text-lg text-center">
                      Hi, {user.username || "No username available"}!
                    </p>
                  )}
                </div>

                {/* Bottom logout button */}
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="cursor-pointer hover:bg-white/20 w-full flex items-center justify-center rounded-lg p-2 pr-4 text-sm"
                >
                  <LogOut className="h-5 w-5" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );
}
