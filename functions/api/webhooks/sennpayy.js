const encoder = new TextEncoder();
const toleranceSeconds = 300;

export async function onRequest({ request, env }) {
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
  }

  if (!env.SENNPAYY_WEBHOOK_SECRET) {
    return new Response("Webhook is not configured", { status: 503 });
  }

  const timestamp = request.headers.get("x-sennpayy-timestamp") ?? "";
  const signature = request.headers.get("x-sennpayy-signature") ?? "";
  if (
    !/^\d{1,12}$/.test(timestamp) ||
    Math.abs(Date.now() / 1000 - Number(timestamp)) > toleranceSeconds ||
    !/^[a-f0-9]{64}$/i.test(signature)
  ) {
    return new Response("Invalid webhook signature", { status: 401 });
  }

  const rawBody = new Uint8Array(await request.arrayBuffer());
  const prefix = encoder.encode(`${timestamp}.`);
  const signedBytes = new Uint8Array(prefix.length + rawBody.length);
  signedBytes.set(prefix);
  signedBytes.set(rawBody, prefix.length);

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(env.SENNPAYY_WEBHOOK_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );
  const signatureBytes = Uint8Array.from(signature.match(/../g), (byte) => Number.parseInt(byte, 16));
  if (!(await crypto.subtle.verify("HMAC", key, signatureBytes, signedBytes))) {
    return new Response("Invalid webhook signature", { status: 401 });
  }

  try {
    const event = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(rawBody));
    if (event === null || typeof event !== "object" || Array.isArray(event)) {
      return new Response("Invalid webhook body", { status: 400 });
    }
  } catch {
    return new Response("Invalid webhook body", { status: 400 });
  }

  // This preview endpoint verifies delivery only. Order processing is separate.
  return new Response(null, { status: 204 });
}
