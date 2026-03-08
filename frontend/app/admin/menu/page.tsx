"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader } from "../../../components/ui/Card";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { getAdminToken, clearAdminToken } from "../../../components/admin/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

type MenuItem = {
  id: string;
  name: string;
  desc: string;
  imageUrl?: string | null;
  price: number;
  isAvailable: boolean;
  sort: number;
};

type MenuCategory = {
  id: string;
  name: string;
  sort: number;
  items: MenuItem[];
};

export default function AdminMenuPage() {
  const router = useRouter();
  const token = useMemo(() => (typeof window !== "undefined" ? getAdminToken() : ""), []);

  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // forms
  const [catName, setCatName] = useState("");
  const [catSort, setCatSort] = useState(0);

  const [editingItemId, setEditingItemId] = useState<string>("");

  const [itemCategoryId, setItemCategoryId] = useState("");
  const [itemName, setItemName] = useState("");
  const [itemDesc, setItemDesc] = useState("");
  const [itemImageUrl, setItemImageUrl] = useState("");
  const [itemImageUploading, setItemImageUploading] = useState(false);
  const [itemImageUploadError, setItemImageUploadError] = useState("");
  const [itemPrice, setItemPrice] = useState<number>(0);
  const [itemSort, setItemSort] = useState(0);

  const resetItemForm = () => {
    setEditingItemId("");
    setItemName("");
    setItemDesc("");
    setItemImageUrl("");
    setItemPrice(0);
    setItemSort(0);
  };

  const uploadImage = async (file: File) => {
    setItemImageUploadError("");
    setItemImageUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);

      const res = await fetch(`${API_BASE}/api/admin/uploads/menu`, {
        method: "POST",
        headers: { "x-admin-token": token },
        body: form,
      });

      if (!res.ok) throw new Error(await res.text());
      const data = (await res.json()) as { url: string };
      setItemImageUrl(data.url);
    } catch (e: any) {
      setItemImageUploadError(e?.message || "Image upload failed");
    } finally {
      setItemImageUploading(false);
    }
  };

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/admin/menu`, { headers: { "x-admin-token": token } });
      if (!res.ok) throw new Error(await res.text());
      const data = (await res.json()) as { categories: MenuCategory[] };
      setCategories(data.categories);
      if (!itemCategoryId && data.categories[0]?.id) setItemCategoryId(data.categories[0].id);
    } catch (e: any) {
      setError(e?.message || "Failed to load menu");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      router.replace("/admin/login");
      return;
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, token]);

  const logout = () => {
    clearAdminToken();
    router.push("/admin/login");
  };

  const createCategory = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/admin/menu/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-token": token },
        body: JSON.stringify({ name: catName, sort: catSort }),
      });
      if (!res.ok) throw new Error(await res.text());
      setCatName("");
      setCatSort(0);
      await load();
    } catch (e: any) {
      alert(e?.message || "Create category failed");
    }
  };

  const createItem = async () => {
    try {
      const isEditing = Boolean(editingItemId);
      const url = isEditing
        ? `${API_BASE}/api/admin/menu/items/${editingItemId}`
        : `${API_BASE}/api/admin/menu/items`;

      const res = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json", "x-admin-token": token },
        body: JSON.stringify({
          categoryId: itemCategoryId,
          name: itemName,
          desc: itemDesc,
          imageUrl: itemImageUrl,
          price: itemPrice,
          sort: itemSort,
          ...(isEditing ? {} : { isAvailable: true }),
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      resetItemForm();
      await load();
    } catch (e: any) {
      alert(e?.message || (editingItemId ? "Update item failed" : "Create item failed"));
    }
  };

  const startEdit = (it: MenuItem, categoryId: string) => {
    setEditingItemId(it.id);
    setItemCategoryId(categoryId);
    setItemName(it.name);
    setItemDesc(it.desc || "");
    setItemImageUrl(it.imageUrl || "");
    setItemPrice(Number(it.price || 0));
    setItemSort(Number(it.sort || 0));
    // scroll to top form
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleAvailability = async (item: MenuItem) => {
    try {
      const res = await fetch(`${API_BASE}/api/admin/menu/items/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "x-admin-token": token },
        body: JSON.stringify({ isAvailable: !item.isAvailable }),
      });
      if (!res.ok) throw new Error(await res.text());
      await load();
    } catch (e: any) {
      alert(e?.message || "Update failed");
    }
  };

  const deleteItem = async (id: string) => {
    if (!confirm("Delete this item?")) return;
    try {
      const res = await fetch(`${API_BASE}/api/admin/menu/items/${id}`, {
        method: "DELETE",
        headers: { "x-admin-token": token },
      });
      if (!res.ok) throw new Error(await res.text());
      await load();
    } catch (e: any) {
      alert(e?.message || "Delete failed");
    }
  };

  const deleteCategory = async (id: string) => {
    if (!confirm("Delete this category? (All items will be deleted)")) return;
    try {
      const res = await fetch(`${API_BASE}/api/admin/menu/categories/${id}`, {
        method: "DELETE",
        headers: { "x-admin-token": token },
      });
      if (!res.ok) throw new Error(await res.text());
      await load();
    } catch (e: any) {
      alert(e?.message || "Delete failed");
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Menu Manager</h1>
          <p className="mt-1 text-sm text-zinc-600">Add, hide, or delete menu items.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => router.push("/admin/dashboard")}>
            Orders
          </Button>
          <Button variant="secondary" onClick={load}>
            Refresh
          </Button>
          <Button variant="ghost" onClick={logout}>
            Logout
          </Button>
        </div>
      </div>

      {loading && <p className="mt-6 text-sm text-zinc-600">Loading…</p>}
      {error && <p className="mt-6 text-sm text-red-600">{error}</p>}

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="text-lg font-bold">Add Category</h2>
          </CardHeader>
          <CardContent className="grid gap-3">
            <Input placeholder="Category name (e.g., Starters)" value={catName} onChange={(e) => setCatName(e.target.value)} />
            <Input
              placeholder="Sort (optional)"
              type="number"
              value={catSort}
              onChange={(e) => setCatSort(Number(e.target.value))}
            />
            <Button onClick={createCategory}>Create Category</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-lg font-bold">{editingItemId ? "Edit Menu Item" : "Add Menu Item"}</h2>
          </CardHeader>
          <CardContent className="grid gap-3">
            <label className="text-sm font-semibold">Category</label>
            <select
              className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-gold-200/30"
              value={itemCategoryId}
              onChange={(e) => setItemCategoryId(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <Input placeholder="Item name" value={itemName} onChange={(e) => setItemName(e.target.value)} />
            <Input placeholder="Description" value={itemDesc} onChange={(e) => setItemDesc(e.target.value)} />

            <div className="grid gap-2">
              <label className="text-sm font-semibold">Upload Image (optional)</label>
              <input
                type="file"
                accept="image/*"
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-black outline-none"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadImage(f);
                }}
              />
              {itemImageUploading && <p className="text-xs text-zinc-600">Uploading…</p>}
              {itemImageUploadError && <p className="text-xs text-red-600">{itemImageUploadError}</p>}
            </div>

            <Input
              placeholder="Image URL (optional)"
              value={itemImageUrl}
              onChange={(e) => setItemImageUrl(e.target.value)}
            />

            {itemImageUrl && (
              <div className="mt-1">
                <div className="text-xs text-zinc-600">Preview</div>
                <img
                  src={itemImageUrl}
                  alt="Preview"
                  className="mt-1 h-24 w-full rounded-xl object-cover border border-zinc-200"
                  loading="lazy"
                />
              </div>
            )}
            <Input
              placeholder="Price (GBP)"
              type="number"
              step="0.01"
              value={itemPrice}
              onChange={(e) => setItemPrice(Number(e.target.value))}
            />
            <Input
              placeholder="Sort (optional)"
              type="number"
              value={itemSort}
              onChange={(e) => setItemSort(Number(e.target.value))}
            />
            <Button onClick={createItem} disabled={!itemCategoryId}>
              {editingItemId ? "Save Changes" : "Create Item"}
            </Button>

            {editingItemId && (
              <Button variant="ghost" onClick={resetItemForm}>
                Cancel Editing
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4">
        {categories.map((c) => (
          <Card key={c.id}>
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-base font-extrabold">{c.name}</div>
                <div className="text-xs text-zinc-600">Items: {c.items.length} • Sort: {c.sort}</div>
              </div>
              <Button variant="ghost" onClick={() => deleteCategory(c.id)}>
                Delete Category
              </Button>
            </CardHeader>
            <CardContent className="grid gap-3">
              {c.items.length === 0 && <p className="text-sm text-zinc-600">No items yet.</p>}

              <div className="grid gap-2">
                {c.items.map((it) => (
                  <div
                    key={it.id}
                    className="flex flex-col gap-2 rounded-2xl border border-zinc-200 p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="font-bold">
                        {it.name} • £{Number(it.price).toFixed(2)}{" "}
                        {!it.isAvailable && <span className="text-xs font-bold text-red-600">(Hidden)</span>}
                      </div>
                      <div className="text-sm text-zinc-600">{it.desc}</div>
                      {it.imageUrl && (
                        <div className="mt-2">
                          <img
                            src={it.imageUrl}
                            alt={it.name}
                            className="h-16 w-24 rounded-lg object-cover border border-zinc-200"
                            loading="lazy"
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button variant="secondary" onClick={() => startEdit(it, c.id)}>
                        Edit
                      </Button>
                      <Button variant="secondary" onClick={() => toggleAvailability(it)}>
                        {it.isAvailable ? "Hide" : "Show"}
                      </Button>
                      <Button variant="ghost" onClick={() => deleteItem(it.id)}>
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}
