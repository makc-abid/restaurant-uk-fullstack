"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Card, CardContent, CardHeader } from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { setAdminToken } from "../../../components/admin/auth";

export default function AdminLoginPage() {
  const router = useRouter();
  const [token, setToken] = useState("");

  const submit = () => {
    if (!token.trim()) {
      alert("Enter admin token");
      return;
    }
    setAdminToken(token.trim());
    router.push("/admin/dashboard");
  };

  return (
    <main className="mx-auto flex max-w-6xl px-4 py-14">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader>
            <h1 className="text-2xl font-extrabold tracking-tight">Admin Login</h1>
            <p className="mt-1 text-sm text-zinc-600">Enter your admin token to manage orders.</p>
          </CardHeader>
          <CardContent className="grid gap-3">
            <Input
              placeholder="Admin token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
            <Button onClick={submit}>Continue</Button>
            <p className="text-xs text-zinc-500">
              Tip: Set <code className="rounded bg-zinc-100 px-1 py-0.5">ADMIN_TOKEN</code> in backend <code className="rounded bg-zinc-100 px-1 py-0.5">.env</code>.
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
