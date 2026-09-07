const shopId = location.href.match(/-i\.(\d+)\./) ? location.href.match(/-i\.(\d+)\./)[1] : "71315753";
const links = [...document.querySelectorAll('a[href*="-i."]')];
const items = links.map(a => {
  const m = a.href.match(/(\d+)-i\.(\d+)\.(\d+)/);
  return m ? { name: (a.innerText || a.textContent || "").trim().slice(0, 60), item_id: m[3], shop_id: m[2], canonical: m[1] } : null;
}).filter(Boolean);
const uniq = [...new Map(items.map(i => [i.item_id, i])).values()];
return { shopId, total: uniq.length, sample: uniq.slice(0, 8) };
