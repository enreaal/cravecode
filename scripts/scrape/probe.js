const all = [...document.querySelectorAll('a')].map(a => a.getAttribute('href')).filter(Boolean);
const prod = all.filter(h => /-i\.\d+\.\d+/.test(h));
window.scrollTo(0, document.body.scrollHeight);
return { totalLinks: all.length, prodLinks: prod.length, sample: prod.slice(0,5), bodyLen: document.body.innerText.length, textSample: document.body.innerText.slice(0, 300) };
