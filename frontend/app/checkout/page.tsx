"use client";

import { useMemo, useState } from "react";
import { useCart } from "../../components/cartStore";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Textarea } from "../../components/ui/Textarea";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

export default function CheckoutPage() {
  const { items, removeOne, addItem, clear } = useCart();
  const [type, setType] = useState<"delivery" | "pickup">("delivery");
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  const subtotal = useMemo(() => items.reduce((s, it) => s + it.price * it.qty, 0), [items]);
  const deliveryFee = type === "delivery" && subtotal > 0 ? 2.5 : 0;
  const total = subtotal + deliveryFee;

  const pay = async () => {
    if (!name || !phone || (type === "delivery" && !address)) {
      alert("Please fill required details.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/checkout-session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderType: type,
          customer: { name, phone, address: type === "delivery" ? address : "" },
          notes,
          items: items.map((i) => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })),
        }),
      });

      if (!res.ok) throw new Error(await res.text());
      const data = (await res.json()) as { url: string };
      window.location.href = data.url;
    } catch (e: any) {
      alert(e?.message || "Payment init failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <h1 className="text-2xl font-extrabold tracking-tight">Checkout</h1>
            <p className="mt-1 text-sm text-zinc-600">Review cart items and proceed to payment.</p>
          </CardHeader>
          <CardContent className="grid gap-3">
            {items.length === 0 ? (
              <p className="text-sm text-zinc-600">Cart is empty. Add items from Menu.</p>
            ) : (
              <>
                {items.map((it) => (
                  <div key={it.id} className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3">
                    <div>
                      <div className="text-sm font-bold">{it.name}</div>
                      <div className="text-xs text-zinc-600">£{it.price.toFixed(2)} × {it.qty}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="secondary" onClick={() => removeOne(it.id)}>-</Button>
                      <Button variant="secondary" onClick={() => addItem(it)}>+</Button>
                    </div>
                  </div>
                ))}
                <Button variant="ghost" onClick={clear} className="justify-start">
                  Clear cart
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <h2 className="text-lg font-bold">Order Details</h2>
            <p className="mt-1 text-sm text-zinc-600">Delivery or Pickup</p>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="flex gap-2">
              <Button
                variant={type === "delivery" ? "primary" : "secondary"}
                className="w-full"
                onClick={() => setType("delivery")}
              >
                Delivery
              </Button>
              <Button
                variant={type === "pickup" ? "primary" : "secondary"}
                className="w-full"
                onClick={() => setType("pickup")}
              >
                Pickup
              </Button>
            </div>

            <div className="grid gap-3">
              <Input placeholder="Full name *" value={name} onChange={(e) => setName(e.target.value)} />
              <Input placeholder="Phone (UK) *" value={phone} onChange={(e) => setPhone(e.target.value)} />
              {type === "delivery" && (
                <Input placeholder="Delivery address *" value={address} onChange={(e) => setAddress(e.target.value)} />
              )}
              <Textarea placeholder="Order notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm">
              <Row label="Subtotal" value={`£${subtotal.toFixed(2)}`} />
              <Row label="Delivery fee" value={`£${deliveryFee.toFixed(2)}`} />
              <Row label={<span className="font-bold">Total</span>} value={<span className="font-bold">£{total.toFixed(2)}</span>} />
            </div>

            <Button disabled={items.length === 0 || loading} onClick={pay} className="w-full">
              {loading ? "Redirecting…" : "Pay with Stripe"}
            </Button>

            <p className="text-xs text-zinc-500">
              API: <code className="rounded bg-zinc-100 px-1 py-0.5">{API_BASE}</code>
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

function Row({ label, value }: { label: any; value: any }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-zinc-600">{label}</span>
      <span>{value}</span>
    </div>
  );
}
