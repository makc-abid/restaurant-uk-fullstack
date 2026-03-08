"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./cartStore";
import { useSession } from "next-auth/react";

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href;
  return (
    <Link
      href={href}
      className={`text-sm font-medium transition ${
  active ? "text-gold-200" : "text-zinc-300 hover:text-gold-200"
}`}
    >
      {children}
    </Link>
  );
}

export function Navbar() {
  const { count } = useCart();
  const { status } = useSession();
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-ink-950/70 backdrop-blur">
  <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
    <Link href="/" className="text-xl font-extrabold tracking-[0.12em] text-gold-200">
      TASTEBITE
    </Link>
        <nav className="flex items-center gap-5">
          <NavLink href="/menu">Menu</NavLink>
          <NavLink href="/checkout">Checkout ({count})</NavLink>
          {status === "authenticated" ? (
            <NavLink href="/logout">Logout</NavLink>
          ) : (
            <NavLink href="/login">Login</NavLink>
          )}
          <NavLink href="/admin/login">Admin</NavLink>
        </nav>
      </div>
    </header>
  );
}
