const headers = { "Cache-Control": "no-store" };
const reply = (data, status) => Response.json(data, { status, headers });
const bounded = (value, min, max) =>
  typeof value === "string" && value.trim().length >= min && value.trim().length <= max;

export async function onRequest({ request, env }) {
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { ...headers, Allow: "POST" } });
  }
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return reply({ error: "Permintaan tidak diizinkan." }, 403);
  }
  if (!env.ORDERS) return reply({ error: "Pemesanan belum tersedia." }, 503);

  let order;
  try {
    const body = await request.text();
    if (body.length > 12000) return reply({ error: "Pesanan terlalu besar." }, 413);
    order = JSON.parse(body);
  } catch {
    return reply({ error: "Pesanan tidak valid." }, 400);
  }
  if (
    !order || !bounded(order.name, 2, 100) || !bounded(order.address, 10, 500) ||
    !bounded(order.phone, 8, 25) || !/^\+?[0-9 ()-]+$/.test(order.phone) ||
    !["grab", "sicepat"].includes(order.courier) ||
    typeof order.id !== "string" || !/^[a-f0-9-]{36}$/.test(order.id) ||
    !Array.isArray(order.items) || order.items.length < 1 || order.items.length > 30 ||
    order.items.some((item) => !item || !bounded(item.id, 1, 160) ||
      !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) ||
    new Set(order.items.map(({ id }) => id)).size !== order.items.length
  ) return reply({ error: "Periksa keranjang dan informasi penerima." }, 400);

  const name = order.name.trim();
  const phone = order.phone.trim();
  const address = order.address.trim();
  const requested = order.items.map(({ id, quantity }) => ({ id, quantity }))
    .sort((a, b) => a.id.localeCompare(b.id));
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(
    JSON.stringify([name, phone, address, order.courier, requested]),
  ));
  const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");

  const findOrder = () => env.ORDERS.prepare(
    "SELECT id, request_hash, subtotal FROM orders WHERE id = ?",
  ).bind(order.id).first();
  const confirmation = (saved, status) => saved.request_hash === hash
    ? reply({ id: saved.id, subtotal: saved.subtotal }, status)
    : reply({ error: "Referensi ini sudah dipakai untuk pesanan lain." }, 409);

  try {
    const existing = await findOrder();
    if (existing) return confirmation(existing, 200);

    const catalog = await env.ASSETS.fetch(new URL("/order-catalog.json", request.url));
    if (!catalog.ok) return reply({ error: "Katalog sedang tidak tersedia." }, 503);
    const itemsById = new Map((await catalog.json()).map((item) => [item.id, item]));
    const items = [];
    for (const { id, quantity } of requested) {
      const product = itemsById.get(id);
      if (!product || quantity > product.stock) {
        return reply({ error: "Produk atau jumlah tidak tersedia. Periksa keranjang." }, 409);
      }
      items.push({ id, quantity, title: product.title, price: product.price });
    }
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const result = await env.ORDERS.prepare(
      "INSERT INTO orders (id, request_hash, customer_name, phone, address, courier, items, subtotal) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING",
    ).bind(order.id, hash, name, phone, address, order.courier, JSON.stringify(items), subtotal).run();
    if (result.meta.changes === 0) return confirmation(await findOrder(), 200);
    return reply({ id: order.id, subtotal }, 201);
  } catch {
    return reply({ error: "Pesanan belum dapat disimpan. Silakan coba lagi." }, 503);
  }
}
