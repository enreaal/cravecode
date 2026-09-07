const r = await fetch("/api/v4/item/get?itemid=29544171485&shopid=71315753", {
  credentials: "include",
  headers: { "x-api-source": "pc", "accept": "application/json" },
});
const status = r.status;
let errno = null, hasItem = false, keys = [];
try {
  const j = await r.json();
  errno = j.errno ?? j.error ?? null;
  hasItem = !!(j.data && j.data.item_id !== undefined);
  if (j.data) keys = Object.keys(j.data).slice(0, 40);
} catch (e) {}
return { status, errno, hasItem, keys };
