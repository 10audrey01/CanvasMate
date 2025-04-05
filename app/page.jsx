"use client";

import { useState } from "react";
import { Calendar, CheckSquare, Settings, User } from "lucide-react";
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
import { Toggle } from "@/components/ui/toggle";

export default function Home() {
  const [viewMode, setViewMode] =
    (useState < "calendar") | ("tasks" > "calendar");

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-400 via-indigo-500 to-purple-600">
      <div className="flex-1 p-6 flex flex-col">
        {/* Top navigation area */}
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-2xl font-bold text-white drop-shadow-md">
            My Dashboard
          </h1>

          <div className="flex items-center gap-4">
            <div className="flex items-center rounded-full overflow-hidden bg-white/20 backdrop-blur-sm shadow-lg">
              <Toggle
                pressed={viewMode === "calendar"}
                onPressedChange={() => setViewMode("calendar")}
                aria-label="Calendar view"
                className="rounded-l-full border-0 data-[state=on]:bg-white/30 data-[state=on]:text-white text-white/80 hover:text-white hover:bg-white/20"
              >
                <Calendar className="h-4 w-4" />
                <span className="ml-2 hidden sm:inline">Calendar</span>
              </Toggle>
              <Toggle
                pressed={viewMode === "tasks"}
                onPressedChange={() => setViewMode("tasks")}
                aria-label="Tasks view"
                className="rounded-r-full border-0 data-[state=on]:bg-white/30 data-[state=on]:text-white text-white/80 hover:text-white hover:bg-white/20"
              >
                <CheckSquare className="h-4 w-4" />
                <span className="ml-2 hidden sm:inline">Tasks</span>
              </Toggle>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-10 w-10 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-sm shadow-lg"
                >
                  <Image
                    src="/placeholder.svg?height=40&width=40"
                    alt="Profile"
                    width={40}
                    height={40}
                    className="rounded-full"
                  />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="bg-white/90 backdrop-blur-md border-none shadow-xl"
              >
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-purple-200" />
                <DropdownMenuItem className="hover:bg-indigo-50">
                  <User className="mr-2 h-4 w-4 text-indigo-500" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-indigo-50">
                  <Settings className="mr-2 h-4 w-4 text-indigo-500" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-purple-200" />
                <DropdownMenuItem className="hover:bg-indigo-50">
                  Log out
                </DropdownMenuItem>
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
