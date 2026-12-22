// Tells Bing and the other IndexNow search engines (https://www.indexnow.org)
// that pages changed. Run after a deploy that changed their words:
//   npm run indexnow
// The key is public by design: it only proves that we can put a file on the site.
const site = "https://hallmark-rose.vercel.app", key = "74ed3a5fde0051b15aa8ed9d77175603";

const map = await fetch(`${site}/sitemap.xml`).then((r) => r.text());
const urlList = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!urlList.length || urlList.some((u) => !u.startsWith(site))) throw new Error("The sitemap isn't the live one.");
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}/${key}.txt`, urlList }),
});
console.log(`${urlList.length} pages sent, answer ${res.status}`);
if (!res.ok) process.exit(1);
