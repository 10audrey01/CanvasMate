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
import ActiveLink from "@/components/ui/ActiveLink";
import TasksPage from "./task/page";

export default function Home() {
  return (
    <div>
      <div className="flex-1 p-6 flex flex-col">
        {/* Main content area */}
        <div className="flex-1 flex items-center justify-center">
          <div className="bg-white/20 backdrop-blur-md p-12 rounded-2xl shadow-xl text-center text-white max-w-md w-full">
            <h2 className="text-2xl font-light mb-4">Calendar View</h2>
            <p className="text-white/80">Plz implement calendar :D</p>
          </div>
        </div>
      </div>
    </div>
  );
}
