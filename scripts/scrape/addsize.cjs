const fs = require("fs");
const dir = "src/content/products";
for (const f of fs.readdirSync(dir)) {
  const p = dir + "/" + f;
  let t = fs.readFileSync(p, "utf8");
  const nm = (t.match(/^title:\s*"([^"]*)"/m) || [])[1] || "";
  const L = nm.toLowerCase();
  const size = L.includes("big size") || /\bbig\b/.test(L)
    ? "big"
    : L.includes("body size") || /\bbody\b/.test(L)
    ? "body"
    : L.includes("medium")
    ? "medium"
    : L.includes("small")
    ? "small"
    : L.includes("mini")
    ? "mini"
    : null;
  if (size && !/\nsize: /.test(t)) {
    const anchor = /\nkind: [^\n]*\n/.exec(t);
    if (anchor) {
      t = t.slice(0, anchor.index + anchor[0].length) + "size: " + JSON.stringify(size) + "\n" + t.slice(anchor.index + anchor[0].length);
    } else {
      t = t.replace(/(shopid: \d+\n)/, "$1" + "size: " + JSON.stringify(size) + "\n");
    }
    fs.writeFileSync(p, t);
  }
  console.log(f.slice(0, 24), "->", size || "n/a");
}
