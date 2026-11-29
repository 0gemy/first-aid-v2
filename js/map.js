/* Nearest hospitals: OpenStreetMap data (Overpass) + free OSRM routing. No API keys. */
(function () {
  function init() {
    var el = document.getElementById("nc-map"); if (!el || !window.L) return;
    var map = L.map("nc-map").setView([30.0444, 31.2357], 12);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap contributors", maxZoom: 19 }).addTo(map);
    var userM = null, hosM = null, routeL = null;
    var btn = document.getElementById("findNearest"), st = document.getElementById("mapStatus"),
      info = document.getElementById("hospitalInfo"), nm = document.getElementById("hospitalName"),
      ds = document.getElementById("hospitalDist"), lk = document.getElementById("hospitalLink"), list = document.getElementById("hosList");
    var hospIcon = L.divIcon({ className: "", html: '<div style="font-size:30px;line-height:1;filter:drop-shadow(0 2px 5px rgba(0,0,0,.4))">🏥</div>', iconSize: [34, 34], iconAnchor: [17, 34], popupAnchor: [0, -36] });
    var SERVERS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter", "https://overpass.private.coffee/api/interpreter"];

    function status(msg, type) { if (!st) return; st.textContent = msg; st.className = "map-status " + type; }
    function hav(a, b, c, d) {
      var R = 6371, r = Math.PI / 180, dLa = (c - a) * r, dLo = (d - b) * r;
      var x = Math.sin(dLa / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(dLo / 2) ** 2;
      return 2 * R * Math.asin(Math.sqrt(x));
    }
    function overpass(q) {
      /* ask all servers at once, take the first good answer (public servers are often slow) */
      return new Promise(function (resolve, reject) {
        var left = SERVERS.length, done = false;
        SERVERS.forEach(function (u) {
          var ctl = ("AbortController" in window) ? new AbortController() : null;
          var t = setTimeout(function () { if (ctl) ctl.abort(); }, 20000);
          fetch(u, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "Content-Type": "application/x-www-form-urlencoded" }, signal: ctl ? ctl.signal : undefined })
            .then(function (r) { if (!r.ok) throw new Error("op " + r.status); return r.json(); })
            .then(function (d) { clearTimeout(t); if (!done) { done = true; resolve(d); } })
            .catch(function (e) { clearTimeout(t); if (--left === 0 && !done) reject(e); });
        });
      });
    }
    function search(lat, lon) {
      var radii = [3000, 7000, 15000, 30000], k = 0;
      function step() {
        status("🔍 جاري البحث في نطاق " + radii[k] / 1000 + " كم…", "loading");
        var q = '[out:json][timeout:15];nwr["amenity"="hospital"](around:' + radii[k] + "," + lat + "," + lon + ');out center 20;';
        return overpass(q).then(function (d) {
          var items = (d.elements || []).map(function (e) {
            var la = e.lat || (e.center && e.center.lat), lo = e.lon || (e.center && e.center.lon);
            if (la == null) return null;
            var t = e.tags || {};
            return { lat: la, lon: lo, name: t["name:ar"] || t.name || "مستشفى", dist: hav(lat, lon, la, lo) };
          }).filter(Boolean).sort(function (a, b) { return a.dist - b.dist; });
          if (items.length) return items.slice(0, 5);
          if (++k < radii.length) return step();
          return [];
        });
      }
      return step();
    }
    function route(from, h) {
      var url = "https://router.project-osrm.org/route/v1/driving/" + from.lon + "," + from.lat + ";" + h.lon + "," + h.lat + "?overview=full&geometries=geojson";
      return fetch(url).then(function (r) { if (!r.ok) throw new Error("osrm"); return r.json(); }).then(function (d) {
        if (d.code !== "Ok") throw new Error("osrm");
        var rt = d.routes[0];
        return { geo: rt.geometry, km: (rt.distance / 1000).toFixed(1), min: Math.max(1, Math.ceil(rt.duration / 60)) };
      });
    }
    function show(from, h) {
      if (hosM) map.removeLayer(hosM); if (routeL) map.removeLayer(routeL);
      hosM = L.marker([h.lat, h.lon], { icon: hospIcon }).addTo(map).bindPopup("<b>" + h.name + "</b>");
      var gm = "https://www.google.com/maps/dir/" + from.lat + "," + from.lon + "/" + h.lat + "," + h.lon;
      if (lk) { lk.href = gm; lk.target = "_blank"; lk.rel = "noopener"; }
      function paint(km, min, approx) {
        if (nm) nm.textContent = "🏥 " + h.name;
        if (ds) ds.textContent = "🛣️ " + km + " كم" + (min ? "  |  ⏱️ حوالي " + min + " دقيقة" : "") + (approx ? "  (مسافة مباشرة تقريبية)" : "");
        if (info) info.classList.add("visible");
        status("✅ أقرب مستشفى: " + h.name + " على بُعد " + km + " كم", "success");
      }
      return route(from, h).then(function (r) {
        routeL = L.geoJSON(r.geo, { style: { color: "#650101", weight: 5, opacity: 0.85, dashArray: "8, 4" } }).addTo(map);
        map.fitBounds(routeL.getBounds(), { padding: [40, 40] });
        paint(r.km, r.min, false);
      }).catch(function () {
        routeL = L.polyline([[from.lat, from.lon], [h.lat, h.lon]], { color: "#650101", weight: 4, dashArray: "6,8" }).addTo(map);
        map.fitBounds(routeL.getBounds(), { padding: [40, 40] });
        paint(h.dist.toFixed(1), null, true);
      });
    }
    function renderList(from, items) {
      if (!list) return; list.innerHTML = "";
      items.forEach(function (h, i) {
        var li = document.createElement("li");
        li.innerHTML = "<span><b>" + (i + 1) + ". " + h.name.replace(/[<>&]/g, "") + "</b></span><small>" + h.dist.toFixed(1) + " كم</small>";
        li.onclick = function () { show(from, h); };
        list.appendChild(li);
      });
    }
    if (!btn) return;
    btn.addEventListener("click", function () {
      if (!navigator.geolocation) { status("❌ المتصفح لا يدعم تحديد الموقع، اتصل بـ 123", "error"); return; }
      btn.disabled = true; if (info) info.classList.remove("visible");
      status("⏳ جاري تحديد موقعك…", "loading");
      navigator.geolocation.getCurrentPosition(function (pos) {
        var from = { lat: pos.coords.latitude, lon: pos.coords.longitude };
        if (userM) map.removeLayer(userM);
        userM = L.marker([from.lat, from.lon]).addTo(map).bindPopup("📍 موقعك الحالي").openPopup();
        map.setView([from.lat, from.lon], 14);
        search(from.lat, from.lon).then(function (items) {
          if (!items.length) { status("⚠️ ما لقيتش مستشفيات في نطاق 30 كم. اتصل بالإسعاف 123", "error"); return; }
          renderList(from, items);
          return show(from, items[0]);
        }).catch(function (e) { console.error(e); status("❌ حصل خطأ في البحث (تأكد من الإنترنت). لو الحالة طارئة اتصل بـ 123", "error"); })
          .then(function () { btn.disabled = false; });
      }, function () { status("❌ تعذّر تحديد موقعك. اسمح بالوصول للموقع أو اتصل بـ 123", "error"); btn.disabled = false; }, { enableHighAccuracy: true, timeout: 15000 });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
