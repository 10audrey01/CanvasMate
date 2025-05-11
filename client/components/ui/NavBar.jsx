"use client";
import { Button } from "@/components/ui/button";
import {
  Calendar as CalendarIcon,
  CheckSquare,
  Settings,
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
import Avatar from "./Avatar";

import ActiveLink from "@/components/ui/ActiveLink";

export default function NavBar() {
  const { logout } = useLogout();
  const { dispatch, user } = useAuthContext();

  const handleLogout = () => {
    logout(dispatch);

    // Redirect to the login page after logout
    window.location.href = "/auth/login";
  };

  console.log("user in navbar", user)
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
                  <Avatar username={user ? user.username : "default" } ></Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild className="cursor-pointer">
                  <a href="/profile">
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </a>
                </DropdownMenuItem>

                <DropdownMenuItem className="cursor-pointer">
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="cursor-pointer"
                >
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
