"use client";

import { useEffect, useState } from "react";
import { useCart } from "../../components/cartStore";
import { Card, CardContent, CardHeader } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

type MenuItem = { id: string; name: string; desc: string; price: number; imageUrl?: string | null };
type MenuCategory = { id?: string; name: string; items: MenuItem[] };

export default function MenuPage() {
  const { addItem } = useCart();
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API_BASE}/api/menu`, { cache: "no-store" });
        if (!res.ok) throw new Error(await res.text());
        const data = (await res.json()) as { categories: { id: string; name: string; items: MenuItem[] }[] };
        setCategories((data.categories || []).map((c) => ({ id: c.id, name: c.name, items: c.items || [] })));
      } catch (e: any) {
        setCategories([]);
        setError(e?.message || "Failed to load menu");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Menu</h1>
          <p className="mt-1 text-sm text-zinc-600">
            Browse categories and add items to cart.
            {loading ? " (loading…)" : ""}
          </p>
        </div>
      </div>

      {!loading && error && <p className="mt-6 text-sm text-red-600">{error}</p>}
      {!loading && !error && categories.length === 0 && (
        <p className="mt-6 text-sm text-zinc-600">
          No menu items yet. Please add categories/items from Admin Panel.
        </p>
      )}

      <div className="mt-6 grid gap-6">
        {categories.map((cat) => (
          <section key={cat.id || cat.name} className="grid gap-3">
            <h2 className="text-lg font-bold">{cat.name}</h2>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cat.items.map((item) => (
                <Card key={item.id} className="overflow-hidden transition hover:-translate-y-0.5 hover:shadow-glow">
                  {item.imageUrl ? (
                    <div className="relative h-40 w-full">
                      {/* Using plain img so external URLs work without next.config */}
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-40 w-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
                    </div>
                  ) : null}

                  <CardHeader>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-base font-bold">{item.name}</div>
                        <div className="mt-1 text-sm text-zinc-600">{item.desc}</div>
                      </div>
                      <div className="text-base font-extrabold text-gold-200">£{Number(item.price).toFixed(2)}</div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Button className="w-full" onClick={() => addItem(item as any)}>
                      Add to Cart
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
