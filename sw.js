// Only serve the two app pages and their fixed dependencies offline.
const prefix = "voices-shell-" + self.registration.scope;
const version = prefix + "stage74-align";
const files = [
  "./", "index.html", "synth.html", "pets.js", "web/languages.js",
  ...["collection","guide","band","tones","park","life","wild","arcade","studio"].flatMap(name => ["web/"+name+".js","web/"+name+".css"]),
  "web/portraits.js","web/wild.wasm","web/timeline.js","web/journal.js","reports/wild-spectral.json","reports/spectral.json","web/landing.js", "web/landing.css","web/wild-art.css", "manifest.webmanifest",
  ...["garden","toys","banner","faces","friends","wild"].map(name => "assets/"+name+".webp"),
  "assets/paw192.png", "assets/paw512.png"
].map(path => new URL(path, self.registration.scope).href);
self.addEventListener("install", event => {
  event.waitUntil(caches.open(version).then(cache =>
    cache.addAll(files.map(url => new Request(url, {cache:"reload"})))));
});
self.addEventListener("activate", event => {
  event.waitUntil((async()=>{
    for (const key of await caches.keys())
      if (key.startsWith(prefix) && key !== version) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  if(event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  url.search = "";
  if (!files.includes(url.href)) return;
  event.respondWith((async()=>{
    try {
      const response = await fetch(event.request);
      if (response.ok) return response;
    } catch {}
    return (await (await caches.open(version)).match(url.href)) || Response.error();
  })());
});
