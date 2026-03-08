"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") || "/";
  const { status } = useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const emailOk = useMemo(() => isValidEmail(email.trim()), [email]);
  const passOk = useMemo(() => password.length >= 6, [password]);

  useEffect(() => {
    if (status === "authenticated") router.replace("/");
  }, [status, router]);

  const loginWithCredentials = async () => {
    setError(null);
    const e = email.trim().toLowerCase();
    if (!isValidEmail(e)) {
      setError("Please enter a valid email.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    const res = await signIn("credentials", {
      email: e,
      password,
      redirect: false,
      callbackUrl,
    });
    setLoading(false);

    if (res?.error) {
      setError("Login failed. Please check your details.");
      return;
    }
    router.push(callbackUrl);
  };

  return (
    <main className="mx-auto flex max-w-6xl px-4 py-14">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader>
            <h1 className="text-2xl font-extrabold tracking-tight">Customer Login</h1>
            <p className="mt-1 text-sm text-zinc-600">Login to save your details and checkout faster.</p>
          </CardHeader>
          <CardContent className="grid gap-3">
            {error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            <div className="grid gap-2">
              <Input
                placeholder="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                placeholder="Password (min 6 chars)"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Button onClick={loginWithCredentials} disabled={loading || !emailOk || !passOk}>
                {loading ? "Signing in..." : "Sign in"}
              </Button>
              <p className="text-xs text-zinc-500">
                Demo validation is enabled. For production, connect this to your database.
              </p>
            </div>

            <div className="my-2 h-px w-full bg-zinc-200" />

            <Button
              variant="outline"
              onClick={() => signIn("google", { callbackUrl })}
            >
              Continue with Google
            </Button>
            <Button
              variant="outline"
              onClick={() => signIn("facebook", { callbackUrl })}
            >
              Continue with Facebook
            </Button>

            <p className="text-xs text-zinc-500">
              Admin login is separate: <a className="underline" href="/admin/login">/admin/login</a>
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
