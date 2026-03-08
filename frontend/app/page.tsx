import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardHeader } from "../components/ui/Card";
import { Button } from "../components/ui/Button";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

async function getHomeSpecials() {
  try {
    const res = await fetch(`${API_BASE}/api/menu`, { cache: "no-store" });
    if (!res.ok) return [];
    const data = await res.json();
    const items = (data?.categories || [])
      .flatMap((c: any) => c.items || [])
      .filter((i: any) => i && i.name)
      .slice(0, 4);

    return items.map((i: any, idx: number) => ({
      id: i.id || `db-${idx}`,
      title: i.name,
      desc: i.desc || "",
      price: Number(i.price || 0),
      tag: "Menu",
      img: i.imageUrl || null,
    }));
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const specials = await getHomeSpecials();
  return (
    <main className="min-h-screen text-zinc-100">
      {/* HERO */}
      <section className="relative overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0">
          <Image
            src="/images/hero.jpg"
            alt="Fine dining hero"
            fill
            priority
            className="object-cover"
          />
          {/* Dark overlay + gold haze */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/10" />
          <div className="absolute inset-0 bg-[radial-gradient(900px_circle_at_20%_10%,rgba(212,175,55,0.18),transparent_60%),radial-gradient(700px_circle_at_85%_25%,rgba(244,201,93,0.14),transparent_55%)]" />
          {/* subtle grain */}
          <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:3px_3px]" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <div className="max-w-2xl">
            <p className="inline-flex items-center rounded-full border border-gold-500/30 bg-black/30 px-3 py-1 text-xs font-semibold text-gold-200">
              Delivery & Pickup • Secure payments
            </p>

            <h1 className="mt-5 font-extrabold leading-[1.05] tracking-tight text-4xl sm:text-6xl">
              Experience <span className="text-gold-200">Fine Dining</span> — <br />
              Crafted for the UK
            </h1>

            <p className="mt-4 max-w-xl text-base leading-7 text-zinc-200/80">
              Elegant ordering experience with premium visuals, secure payments, and fast service.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/menu">
                <Button>View Menu</Button>
              </Link>
              <a href="#hours">
                <Button variant="outline">Opening Hours</Button>
              </a>
            </div>
          </div>
        </div>

        {/* bottom divider glow */}
        <div className="relative h-10">
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold-500/40 to-transparent" />
        </div>
      </section>

      {/* SPECIALS */}
      <section className="relative">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(900px_circle_at_30%_0%,rgba(212,175,55,0.10),transparent_55%)]" />
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold tracking-tight">
              Executive Chef’s <span className="text-gold-200">Specials</span>
            </h2>
            <p className="mt-2 text-sm text-zinc-300/80">From your live menu (added via Admin Panel)</p>
          </div>

          {specials.length === 0 && (
            <p className="mt-8 text-center text-sm text-zinc-300/80">
              No menu items found yet. Add some from <span className="font-semibold">Admin → Menu Manager</span>.
            </p>
          )}

          {/* Cards */}
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {specials.map((d) => (
              <Card key={d.id} className="overflow-hidden transition hover:-translate-y-0.5 hover:shadow-glow">
                <div className="grid grid-cols-5 gap-0">
                  {/* image */}
                  <div className="relative col-span-2 min-h-[140px]">
                    {d.img ? (
                      // Use plain img so external URLs from admin work without next.config
                      <img src={d.img} alt={d.title} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                    ) : (
                      <div className="absolute inset-0 bg-white/5" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-r from-black/25 to-black/55" />
                  </div>

                  {/* content */}
                  <div className="col-span-3">
                    <CardHeader>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-extrabold text-zinc-100">{d.title}</h3>
                            <span className="rounded-full border border-gold-500/30 bg-gold-500/10 px-2 py-0.5 text-[10px] font-bold text-gold-200">
                              {d.tag}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-5 text-zinc-300/80">{d.desc}</p>
                        </div>

                        <div className="text-right">
                          <div className="text-xs text-zinc-400">from</div>
                          <div className="text-base font-extrabold text-gold-200">£{d.price.toFixed(2)}</div>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent>
                      <div className="flex items-center justify-between gap-3">
                        <div className="text-xs text-zinc-400">
                          30–45 mins • Delivery + Pickup
                        </div>
                        <Link href="/menu">
                          <Button className="px-5">View Menu</Button>
                        </Link>
                      </div>
                    </CardContent>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <div className="mt-8 flex justify-center">
            <Link href="/menu">
              <Button variant="outline">View Full Menu</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* REVIEWS + CHECKOUT PREVIEW */}
      <section className="relative">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(900px_circle_at_70%_0%,rgba(244,201,93,0.10),transparent_55%)]" />
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-center text-3xl font-extrabold tracking-tight">
            Guest <span className="text-gold-200">Reviews</span>
          </h2>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {/* Reviews card with image vibe */}
            <Card className="overflow-hidden">
              <div className="relative min-h-[320px]">
                <Image
                  src="/images/reviews.jpg"
                  alt="Drinks and ambience"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20" />

                <div className="absolute bottom-0 w-full p-6">
                  <div className="text-sm font-bold text-gold-200">Perfect Pairings</div>
                  <div className="mt-1 text-xs text-zinc-200/80">
                    Fine wines and cocktails served with elegance.
                  </div>

                  <div className="mt-5 grid gap-3">
                    <ReviewLine title="Finesting Vigner" price="£9.50" />
                    <ReviewLine title="White Sauvignon Blanc" price="£9.90" />
                  </div>
                </div>
              </div>
            </Card>

            {/* Checkout preview */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-extrabold text-zinc-100">Delivery + Pickup</div>
                    <div className="mt-1 text-xs text-zinc-400">Preview of the checkout experience</div>
                  </div>

                  <div className="flex gap-2 rounded-2xl border border-white/10 bg-white/5 p-1">
                    <Step active>Cart</Step>
                    <Step active>Details</Step>
                    <Step>Pay</Step>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="grid gap-4">
                <div className="grid gap-3">
                  <InputLike placeholder="Full Name" />
                  <InputLike placeholder="Phone Number" />
                  <InputLike placeholder="Address" />
                  <InputLike placeholder="Notes" />
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
                  <Row label="Subtotal" value="£12.00" />
                  <Row label="Delivery" value="£2.50" />
                  <div className="my-3 h-px bg-white/10" />
                  <Row
                    label={<span className="font-bold text-zinc-200">Order Summary</span>}
                    value={<span className="font-extrabold text-gold-200">£14.50</span>}
                  />
                </div>

                <Button className="w-full py-3">Place Order</Button>

                <p className="text-center text-xs text-zinc-400">
                  Premium UI • Secure Stripe Checkout
                </p>
              </CardContent>
            </Card>
          </div>

          <footer id="hours" className="mt-12 border-t border-white/10 py-6 text-center text-sm text-zinc-400">
            Mon–Thu 12:00–22:00 • Fri–Sat 12:00–23:00 • Sun 12:00–21:00
          </footer>
        </div>
      </section>
    </main>
  );
}

function Step({ children, active }: { children: React.ReactNode; active?: boolean }) {
  return (
    <span
      className={[
        "rounded-xl px-3 py-1 text-xs font-bold",
        active ? "bg-gold-500/15 text-gold-200 border border-gold-500/30" : "text-zinc-400",
      ].join(" ")}
    >
      {children}
    </span>
  );
}

function InputLike({ placeholder }: { placeholder: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-zinc-200/80">
      <span className="text-zinc-400">{placeholder}</span>
    </div>
  );
}

function Row({ label, value }: { label: any; value: any }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-zinc-400">{label}</span>
      <span className="text-zinc-200">{value}</span>
    </div>
  );
}

function ReviewLine({ title, price }: { title: string; price: string }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
      <div className="text-sm font-semibold text-zinc-100">{title}</div>
      <div className="text-sm font-extrabold text-gold-200">{price}</div>
    </div>
  );
}
