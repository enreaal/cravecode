const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let prev = 0;
for (let i = 0; i < 40; i++) {
  window.scrollTo(0, document.body.scrollHeight);
  await sleep(700);
  const n = [...document.querySelectorAll('a[href*="-i."]')].length;
  if (n === prev && i > 4) break;
  prev = n;
}
window.scrollTo(0, 0);
const ids = [...new Set([...document.querySelectorAll('a[href*="-i."]')]
  .map(a => (a.getAttribute('href') || '').match(/-i\.(\d+)\.(\d+)/))
  .filter(Boolean)
  .map(m => ({ shop_id: +m[1], item_id: +m[2] })))];
return { count: ids.length, ids };
