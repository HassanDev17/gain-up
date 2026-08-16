"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, PlusCircle, Dumbbell, LineChart } from "lucide-react";

const items = [
  { href: "/", label: "Home", icon: Home },
  { href: "/workout", label: "Log", icon: PlusCircle },
  { href: "/exercises", label: "Exercises", icon: Dumbbell },
  { href: "/progress", label: "Progress", icon: LineChart },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 flex justify-center px-6 pb-6">
      <div className="flex items-center gap-1 rounded-full bg-ink px-2 py-2 shadow-xl">
        {items.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-label={label}
              className={`flex h-12 w-12 items-center justify-center rounded-full transition-colors ${
                active ? "bg-sage text-ink" : "text-cream/60 hover:text-cream"
              }`}
            >
              <Icon className="size-5" strokeWidth={active ? 2.5 : 2} />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
