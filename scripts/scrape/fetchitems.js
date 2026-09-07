const shopId = 71315753;
const ids = [27489141552,42679634797,58003859406,45301134685,41217314331,29544171485,42434221940,44477578467,44081674855,44912079602,43476908612,49859802926,41360201850,43264992859,42916572648];
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const out = [];
for (const itemid of ids) {
  try {
    const r = await fetch(`/api/v4/item/get?itemid=${itemid}&shopid=${shopId}`, { credentials: "include", headers: { "x-api-source": "pc", "accept": "application/json" } });
    const j = await r.json();
    const d = j.data || {};
    out.push({
      itemid,
      name: d.name,
      price: d.price,
      price_max: d.price_max,
      currency: d.currency,
      stock: d.stock,
      sold: d.sold,
      historical_sold: d.historical_sold,
      image: d.image,
      images: d.images,
      ctime: d.ctime,
      item_status: d.item_status,
      catid: d.catid,
      desc: (d.description || "").slice(0, 1200),
      rating: d.item_rating && d.item_rating.rating_star,
      rating_count: d.item_rating && d.item_rating.rating_count && d.item_rating.rating_count[0],
    });
  } catch (e) {
    out.push({ itemid, error: String(e) });
  }
  await sleep(450 + Math.random() * 400);
}
return out;
