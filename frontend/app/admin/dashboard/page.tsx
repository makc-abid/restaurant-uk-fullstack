"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader } from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";
import { getAdminToken, clearAdminToken } from "../../../components/admin/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

type OrderItem = { id: string; name: string; price: number; qty: number };
type Order = {
  id: string;
  createdAt: string;
  status: string;
  orderType: string;
  totalAmount: number;
  customerName: string;
  customerPhone: string;
  customerAddress: string | null;
  notes: string | null;
  items: OrderItem[];
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = useMemo(() => (typeof window !== "undefined" ? getAdminToken() : ""), []);

  useEffect(() => {
    if (!token) {
      router.replace("/admin/login");
      return;
    }

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API_BASE}/api/admin/orders`, {
          headers: { "x-admin-token": token },
        });
        if (!res.ok) throw new Error(await res.text());
        const data = (await res.json()) as { orders: Order[] };
        setOrders(data.orders);
      } catch (e: any) {
        setError(e?.message || "Failed to load orders");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [router, token]);

  const updateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/admin/orders/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "x-admin-token": token },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = (await res.json()) as { order: Order };
      setOrders((prev) => prev.map((o) => (o.id === id ? data.order : o)));
    } catch (e: any) {
      alert(e?.message || "Update failed");
    }
  };

  const logout = () => {
    clearAdminToken();
    router.push("/admin/login");
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Orders</h1>
          <p className="mt-1 text-sm text-zinc-600">Manage order status in real-time.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => router.push("/admin/menu")}>Menu</Button>
          <Button variant="secondary" onClick={() => location.reload()}>Refresh</Button>
          <Button variant="ghost" onClick={logout}>Logout</Button>
        </div>
      </div>

      {loading && <p className="mt-6 text-sm text-zinc-600">Loading…</p>}
      {error && <p className="mt-6 text-sm text-red-600">{error}</p>}

      <div className="mt-6 grid gap-4">
        {!loading && !error && orders.length === 0 && (
          <p className="text-sm text-zinc-600">No orders yet.</p>
        )}

        {orders.map((o) => (
          <Card key={o.id}>
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="text-sm font-bold">
                  {o.customerName} • {o.orderType.toUpperCase()} • <span className="uppercase">{o.status}</span>
                </div>
                <div className="mt-1 text-xs text-zinc-600">
                  {new Date(o.createdAt).toLocaleString()} • Order ID: <span className="font-mono">{o.id}</span>
                </div>
                {o.customerAddress && (
                  <div className="mt-1 text-xs text-zinc-600">Address: {o.customerAddress}</div>
                )}
                {o.notes && <div className="mt-1 text-xs text-zinc-600">Notes: {o.notes}</div>}
              </div>

              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => updateStatus(o.id, "PENDING")}>Pending</Button>
                <Button variant="secondary" onClick={() => updateStatus(o.id, "PREPARING")}>Preparing</Button>
                <Button variant="secondary" onClick={() => updateStatus(o.id, "READY")}>Ready</Button>
                <Button variant="secondary" onClick={() => updateStatus(o.id, "COMPLETED")}>Completed</Button>
              </div>
            </CardHeader>

            <CardContent className="grid gap-2">
              <div className="grid gap-2">
                {o.items.map((it) => (
                  <div key={it.id} className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm">
                    <span className="font-medium">{it.name} × {it.qty}</span>
                    <span>£{(it.price * it.qty).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between border-t border-zinc-200 pt-3 text-sm">
                <span className="text-zinc-600">Total</span>
                <span className="text-base font-extrabold">£{(o.totalAmount / 100).toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}
