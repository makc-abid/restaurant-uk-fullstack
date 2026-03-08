"use client";

import { signOut } from "next-auth/react";
import { useEffect } from "react";

export default function LogoutPage() {
  useEffect(() => {
    signOut({ callbackUrl: "/" });
  }, []);

  return (
    <main className="mx-auto max-w-4xl px-4 py-14">
      <p className="text-zinc-200">Logging out...</p>
    </main>
  );
}
