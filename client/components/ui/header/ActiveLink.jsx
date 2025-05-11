"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/external/button";

export default function ActiveLink({ href, children, icon, ...props }) {
  const pathname = usePathname();
  const isActive =
    pathname === href ? "rounded-l-md bg-white/30 text-white" : null;

  return (
    <Button
      className={`rounded-md ${isActive} gap-4`}
      variant="ghost"
      {...props}
    >
      <Link href={href} className="flex items-center p-1 gap-2">
        {children}
      </Link>
    </Button>
  );
}
