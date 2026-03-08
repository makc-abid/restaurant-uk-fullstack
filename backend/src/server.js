import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Stripe from "stripe";
import { PrismaClient } from "@prisma/client";
import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
const prisma = new PrismaClient();

// __dirname for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 4000;
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";
const CURRENCY = (process.env.CURRENCY || "gbp").toLowerCase();
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "change-me-123";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_dummy", {
  apiVersion: "2024-06-20",
});

// CORS
app.use(
  cors({
    origin: [FRONTEND_URL],
    credentials: false,
  })
);

// Webhook needs raw body
app.post("/api/stripe-webhook", express.raw({ type: "application/json" }), async (req, res) => {
  const sig = req.headers["stripe-signature"];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) return res.status(400).send("Webhook secret not configured");

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      const orderId = session?.metadata?.orderId;

      if (orderId) {
        await prisma.order.update({
          where: { id: orderId },
          data: {
            status: "PAID",
            stripeSessionId: session.id,
            stripePaymentId: session.payment_intent ? String(session.payment_intent) : null,
          },
        });
        console.log("✅ Order marked as PAID:", orderId);
      }
    }
  } catch (e) {
    console.error("Webhook handler failed:", e);
  }

  res.json({ received: true });
});

// JSON for normal routes
app.use(express.json());

// Static file serving for uploaded assets
const UPLOADS_DIR = path.join(__dirname, "..", "uploads");
const MENU_UPLOADS_DIR = path.join(UPLOADS_DIR, "menu");
fs.mkdirSync(MENU_UPLOADS_DIR, { recursive: true });
app.use("/uploads", express.static(UPLOADS_DIR));

// Multer setup (menu images)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, MENU_UPLOADS_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const safeExt = [".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext) ? ext : ".jpg";
    const unique = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    cb(null, `${unique}${safeExt}`);
  },
});

const uploadMenuImage = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith("image/")) return cb(null, true);
    cb(new Error("Only image files are allowed"));
  },
});

app.get("/health", (req, res) => res.json({ ok: true }));

function requireAdmin(req, res, next) {
  const token = req.headers["x-admin-token"];
  if (!token || token !== ADMIN_TOKEN) {
    return res.status(401).send("Unauthorized");
  }
  next();
}


// Public: get menu (categories + items)
app.get("/api/menu", async (req, res) => {
  try {
    const categories = await prisma.menuCategory.findMany({
      orderBy: [{ sort: "asc" }, { name: "asc" }],
      include: {
        items: {
          where: { isAvailable: true },
          orderBy: [{ sort: "asc" }, { name: "asc" }],
        },
      },
    });

    res.json({
      categories: categories.map((c) => ({
        id: c.id,
        name: c.name,
        sort: c.sort,
        items: c.items.map((i) => ({
          id: i.id,
          name: i.name,
          desc: i.desc,
          imageUrl: i.imageUrl,
          price: i.price / 100,
          isAvailable: i.isAvailable,
          sort: i.sort,
        })),
      })),
    });
  } catch (e) {
    console.error(e);
    res.status(500).send("Failed to load menu");
  }
});

// Admin: list menu (includes unavailable)
app.get("/api/admin/menu", requireAdmin, async (req, res) => {
  const categories = await prisma.menuCategory.findMany({
    orderBy: [{ sort: "asc" }, { name: "asc" }],
    include: { items: { orderBy: [{ sort: "asc" }, { name: "asc" }] } },
  });

  res.json({
    categories: categories.map((c) => ({
      id: c.id,
      name: c.name,
      sort: c.sort,
      items: c.items.map((i) => ({
        id: i.id,
        name: i.name,
        desc: i.desc,
        imageUrl: i.imageUrl,
        price: i.price / 100,
        isAvailable: i.isAvailable,
        sort: i.sort,
      })),
    })),
  });
});

// Admin: create category
app.post("/api/admin/menu/categories", requireAdmin, async (req, res) => {
  const { name, sort } = req.body || {};
  if (!name || !String(name).trim()) return res.status(400).send("Category name required");

  const category = await prisma.menuCategory.create({
    data: { name: String(name).trim(), sort: Number(sort || 0) },
  });
  res.json({ category });
});

// Admin: upload menu image (multipart/form-data)
app.post(
  "/api/admin/uploads/menu",
  requireAdmin,
  (req, res, next) => uploadMenuImage.single("file")(req, res, (err) => {
    if (err) return res.status(400).send(err.message || "Upload failed");
    next();
  }),
  async (req, res) => {
    if (!req.file) return res.status(400).send("No file uploaded");

    const relativeUrl = `/uploads/menu/${req.file.filename}`;
    const absoluteUrl = `${req.protocol}://${req.get("host")}${relativeUrl}`;
    res.json({ url: absoluteUrl, path: relativeUrl, filename: req.file.filename });
  }
);

// Admin: create item
app.post("/api/admin/menu/items", requireAdmin, async (req, res) => {
  const { categoryId, name, desc, imageUrl, price, isAvailable, sort } = req.body || {};
  if (!categoryId) return res.status(400).send("categoryId required");
  if (!name || !String(name).trim()) return res.status(400).send("Item name required");
  const p = Number(price);
  if (!Number.isFinite(p) || p < 0) return res.status(400).send("Invalid price");

  const item = await prisma.menuItem.create({
    data: {
      categoryId: String(categoryId),
      name: String(name).trim(),
      desc: String(desc || ""),
      imageUrl: imageUrl ? String(imageUrl) : null,
      price: Math.round(p * 100),
      isAvailable: isAvailable === false ? false : true,
      sort: Number(sort || 0),
    },
  });
  res.json({ item });
});

// Admin: update item
app.patch("/api/admin/menu/items/:id", requireAdmin, async (req, res) => {
  const id = req.params.id;
  const { name, desc, imageUrl, price, isAvailable, sort, categoryId } = req.body || {};
  const data = {};
  if (name !== undefined) data.name = String(name).trim();
  if (desc !== undefined) data.desc = String(desc);
  if (imageUrl !== undefined) data.imageUrl = imageUrl ? String(imageUrl) : null;
  if (price !== undefined) {
    const p = Number(price);
    if (!Number.isFinite(p) || p < 0) return res.status(400).send("Invalid price");
    data.price = Math.round(p * 100);
  }
  if (isAvailable !== undefined) data.isAvailable = Boolean(isAvailable);
  if (sort !== undefined) data.sort = Number(sort || 0);
  if (categoryId !== undefined) data.categoryId = String(categoryId);

  const item = await prisma.menuItem.update({ where: { id }, data });
  res.json({ item });
});

// Admin: delete item
app.delete("/api/admin/menu/items/:id", requireAdmin, async (req, res) => {
  const id = req.params.id;
  await prisma.menuItem.delete({ where: { id } });
  res.json({ ok: true });
});

// Admin: delete category (cascades items)
app.delete("/api/admin/menu/categories/:id", requireAdmin, async (req, res) => {
  const id = req.params.id;
  await prisma.menuCategory.delete({ where: { id } });
  res.json({ ok: true });
});


// Create Stripe Checkout Session + Create Order in DB
app.post("/api/checkout-session", async (req, res) => {
  try {
    const { orderType, items, customer, notes } = req.body || {};
    if (!orderType || !Array.isArray(items) || items.length === 0) return res.status(400).send("Invalid request");

    if (!customer?.name || !customer?.phone) return res.status(400).send("Customer info missing");
    if (orderType === "delivery" && !customer?.address) return res.status(400).send("Delivery address missing");

    // Convert to pence
    const normalized = items.map((it) => ({
      name: String(it.name || "Item"),
      qty: Number(it.qty || 1),
      price: Math.round(Number(it.price) * 100),
    }));

    const deliveryFee = orderType === "delivery" ? 250 : 0;
    const totalAmount = normalized.reduce((s, it) => s + it.price * it.qty, 0) + deliveryFee;

    // Create order
    const order = await prisma.order.create({
      data: {
        orderType: String(orderType),
        totalAmount,
        customerName: String(customer.name),
        customerPhone: String(customer.phone),
        customerAddress: orderType === "delivery" ? String(customer.address) : null,
        notes: notes ? String(notes) : null,
        items: {
          create: normalized.map((it) => ({ name: it.name, qty: it.qty, price: it.price })),
        },
      },
      include: { items: true },
    });

    const line_items = normalized.map((it) => ({
      quantity: it.qty,
      price_data: {
        currency: CURRENCY,
        unit_amount: it.price,
        product_data: { name: it.name },
      },
    }));

    if (deliveryFee > 0) {
      line_items.push({
        quantity: 1,
        price_data: {
          currency: CURRENCY,
          unit_amount: deliveryFee,
          product_data: { name: "Delivery fee" },
        },
      });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items,
      success_url: `${FRONTEND_URL}/?success=1`,
      cancel_url: `${FRONTEND_URL}/checkout?canceled=1`,
      metadata: { orderId: order.id },
    });

    // Save session id
    await prisma.order.update({
      where: { id: order.id },
      data: { stripeSessionId: session.id },
    });

    return res.json({ url: session.url, orderId: order.id });
  } catch (err) {
    console.error(err);
    return res.status(500).send("Failed to create checkout session");
  }
});

// Admin: list orders
app.get("/api/admin/orders", requireAdmin, async (req, res) => {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
    take: 200,
  });

  // Shape for frontend
  res.json({
    orders: orders.map((o) => ({
      id: o.id,
      createdAt: o.createdAt,
      status: o.status,
      orderType: o.orderType,
      totalAmount: o.totalAmount,
      customerName: o.customerName,
      customerPhone: o.customerPhone,
      customerAddress: o.customerAddress,
      notes: o.notes,
      items: o.items.map((i) => ({ id: i.id, name: i.name, price: i.price / 100, qty: i.qty })),
    })),
  });
});

// Admin: update status
app.patch("/api/admin/orders/:id/status", requireAdmin, async (req, res) => {
  const id = req.params.id;
  const { status } = req.body || {};
  const allowed = ["PENDING", "PREPARING", "READY", "COMPLETED", "CANCELED", "PAID"];
  if (!allowed.includes(String(status || ""))) return res.status(400).send("Invalid status");

  const order = await prisma.order.update({
    where: { id },
    data: { status: String(status) },
    include: { items: true },
  });

  res.json({
    order: {
      id: order.id,
      createdAt: order.createdAt,
      status: order.status,
      orderType: order.orderType,
      totalAmount: order.totalAmount,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      customerAddress: order.customerAddress,
      notes: order.notes,
      items: order.items.map((i) => ({ id: i.id, name: i.name, price: i.price / 100, qty: i.qty })),
    },
  });
});

app.listen(PORT, () => {
  console.log(`✅ Backend running: http://localhost:${PORT}`);
  console.log(`FRONTEND_URL: ${FRONTEND_URL}`);
});
