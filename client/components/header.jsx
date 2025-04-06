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

export function Header() {
  const [viewMode, setViewMode] =
    (useState < "calendar") | ("tasks" > "calendar");

  return (
    <header className="flex items-center justify-between p-4 border-b bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
      <div className="text-xl font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
        My Dashboard
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center border rounded-md overflow-hidden border-indigo-200 dark:border-indigo-800">
          <Toggle
            pressed={viewMode === "calendar"}
            onPressedChange={() => setViewMode("calendar")}
            aria-label="Calendar view"
            className="rounded-none border-0 data-[state=on]:bg-indigo-100 dark:data-[state=on]:bg-indigo-900"
          >
            <Calendar className="h-4 w-4" />
            <span className="ml-2 hidden sm:inline">Calendar</span>
          </Toggle>
          <Toggle
            pressed={viewMode === "tasks"}
            onPressedChange={() => setViewMode("tasks")}
            aria-label="Tasks view"
            className="rounded-none border-0 data-[state=on]:bg-indigo-100 dark:data-[state=on]:bg-indigo-900"
          >
            <CheckSquare className="h-4 w-4" />
            <span className="ml-2 hidden sm:inline">Tasks</span>
          </Toggle>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="relative h-8 w-8 rounded-full ring-2 ring-indigo-200 dark:ring-indigo-700"
            >
              <Image
                src="/placeholder.svg?height=32&width=32"
                alt="Profile"
                width={32}
                height={32}
                className="rounded-full"
              />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="border-indigo-200 dark:border-indigo-800"
          >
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
    </header>
  );
}
