const $ = (id) => document.getElementById(id);

function setStatus(msg, type = "info") {
  const el = $("status");
  el.textContent = msg || "";
  el.className =
    "text-sm " +
    (type === "error"
      ? "text-red-600"
      : type === "ok"
      ? "text-emerald-600"
      : "text-slate-500");
}

function renderList(data) {
  const list = $("list");
  list.innerHTML = "";
  const items = data?.items || [];
  $("meta").textContent = [
    data?.provider ? `provider: ${data.provider}` : null,
    data?.status ? `status: ${data.status}` : null,
    data?.notice ? `notice: ${data.notice}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  if (!items.length) {
    list.innerHTML = '<li class="text-sm text-slate-500">No results</li>';
    return;
  }

  items.forEach((it, idx) => {
    const li = document.createElement("li");
    li.className = "rounded-xl border border-slate-200 p-3 flex flex-col gap-2";
    li.innerHTML = `
          <div class="flex items-start justify-between gap-3">
            <div>
              <div class="font-medium">${it.name ?? "Place"}</div>
              ${
                it.address
                  ? `<div class="text-xs text-slate-500">${it.address}</div>`
                  : ""
              }
              ${
                it.rating != null
                  ? `<div class="text-xs text-amber-600">★ ${it.rating} (${
                      it.user_ratings_total ?? 0
                    })</div>`
                  : ""
              }
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            ${
              it.embedUrl
                ? `<button data-idx="${idx}" class="btn-preview inline-flex items-center gap-1 text-xs px-3 py-1 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700">Preview</button>`
                : ""
            }
            ${
              it.mapsUrl
                ? `<a target="_blank" href="${it.mapsUrl}" class="inline-flex items-center gap-1 text-xs px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200">Open in Maps</a>`
                : ""
            }
          </div>
        `;
    list.appendChild(li);
  });

  // attach preview handlers
  list.querySelectorAll(".btn-preview").forEach((btn) => {
    btn.addEventListener("click", () => {
      const i = Number(btn.getAttribute("data-idx"));
      const item = items[i];
      if (!item?.embedUrl) return;
      $("mapEmpty").classList.add("hidden");
      const iframe = $("mapFrame");
      iframe.src = item.embedUrl;
      iframe.classList.remove("hidden");
    });
  });
}

async function doSearch() {
  const baseUrl = $("baseUrl").value.trim().replace(/\/$/, "");
  const prompt = $("prompt").value.trim();
  const radius = Number($("radius").value || 0) || undefined;
  const openNowVal = $("openNow").value;
  const openNow = openNowVal === "" ? undefined : openNowVal === "true";
  const lat = $("lat").value.trim();
  const lng = $("lng").value.trim();

  if (!prompt) {
    setStatus("Please enter a prompt", "error");
    return;
  }

  setStatus("Searching…");

  $("list").innerHTML = "";
  $("mapFrame").classList.add("hidden");
  $("mapEmpty").classList.remove("hidden");

  const body = { prompt, radius, openNow };
  if (lat && lng) {
    const latNum = Number(lat),
      lngNum = Number(lng);
    if (!Number.isNaN(latNum) && !Number.isNaN(lngNum)) {
      body.lat = latNum;
      body.lng = lngNum;
    }
  }

  try {
    const res = await fetch(baseUrl + "/api/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    renderList(data);
    setStatus(res.ok ? "OK" : `HTTP ${res.status}`, res.ok ? "ok" : "error");

    $("btnCopyJson").onclick = () => {
      navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      setStatus("Response copied to clipboard", "ok");
    };
  } catch (err) {
    console.error(err);
    setStatus("Request failed. Check CORS / server status.", "error");
  }
}

$("btnSearch").addEventListener("click", doSearch);

$("prompt").addEventListener("keydown", (e) => {
  if (e.key === "Enter") doSearch();
});
