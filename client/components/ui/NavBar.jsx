"use client";
import { Button } from "@/components/ui/button";
import {
  Calendar as CalendarIcon,
  CheckSquare,
  CircleUser,
  LogOut,
  User,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useLogout } from "@/hooks/useLogout";
import { useAuthContext } from "@/hooks/useAuthContext";

import ActiveLink from "@/components/ui/ActiveLink";

export default function NavBar() {
  const { logout } = useLogout();
  const { user, dispatch } = useAuthContext();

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
          <h1 className="text-2xl font-bold text-white">My Dashboard</h1>

          <div className="flex items-center gap-4">
            <div className="flex items-center">
              <ActiveLink href="/calendar">
                <CalendarIcon />
                Calendar
              </ActiveLink>
              <ActiveLink href="/task">
                <CheckSquare />
                Tasks
              </ActiveLink>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-10 w-10 rounded-full bg-white/20 hover:bg-white/30"
                >
                  <User className="h-5 w-5 text-white" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="bg-indigo-600 h-50 w-45 flex flex-col justify-between items-center rounded-lg shadow-lg p-2 text-white"
              >
                {/* Top label */}
                <div className="w-full flex flex-col items-center">
                  <DropdownMenuSeparator className="w-full" />
                  <CircleUser className="h-15 w-15 mb-2 stroke-[1.2]" />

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
