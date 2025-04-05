"use client";

import { useState } from "react";
import {
  Calendar as CalendarIcon,
  CheckSquare,
  Settings,
  User,
} from "lucide-react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Home() {
  const [viewMode, setViewMode] = useState("calendar");

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-400 via-indigo-500 to-purple-600">
      <div className="flex-1 p-6 flex flex-col">
        {/* Top navigation area */}
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-2xl font-bold text-white drop-shadow-md">
            My Dashboard
          </h1>

          <div className="flex items-center gap-4">
            <div className="flex items-center">
              <Button
                variant="ghost"
                className={`rounded-l-md ${
                  viewMode === "calendar"
                    ? "bg-white/30 text-white"
                    : "text-white/80"
                }`}
                onClick={() => setViewMode("calendar")}
              >
                <CalendarIcon className="h-4 w-4 mr-2" />
                Calendar
              </Button>
              <Button
                variant="ghost"
                className={`rounded-r-md ${
                  viewMode === "tasks"
                    ? "bg-white/30 text-white"
                    : "text-white/80"
                }`}
                onClick={() => setViewMode("tasks")}
              >
                <CheckSquare className="h-4 w-4 mr-2" />
                Tasks
              </Button>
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
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Log out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Main content area */}
        <div className="flex-1 flex items-center justify-center">
          <div className="bg-white/20 backdrop-blur-md p-12 rounded-2xl shadow-xl text-center text-white max-w-md w-full">
            <h2 className="text-2xl font-light mb-4">
              {viewMode === "calendar" ? "Calendar View" : "Tasks View"}
            </h2>
            <p className="text-white/80">
              This {viewMode} is yet to be implemented
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
