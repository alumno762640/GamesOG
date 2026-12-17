(() => {
  const root = document.querySelector("[data-ssd-bahia]");
  if (!root) return;
  const KEY = "gamesog-bahia";
  const cards = [...root.querySelectorAll("[data-ssd-card]")];
  const bays = [...root.querySelectorAll("[data-bay]")];
  const total = root.querySelector("[data-total]");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const timers = new Map();
  let selected = null;
  let slots = [null, null, null, null];
  const started = [false, false, false, false];
  try { const s = JSON.parse(localStorage.getItem(KEY) || "[]"); if (Array.isArray(s)) slots = [0, 1, 2, 3].map(i => cards.some(c => c.dataset.slug === s[i]) ? s[i] : null); } catch (_) {}
  const byslug = slug => cards.find(c => c.dataset.slug === slug);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(slots)); } catch (_) {} };
  const bootLines = c => ["Detectando tarjeta…", "Enlace SATA III · 6 Gb/s", `Disco ${c.dataset.brand} ${c.dataset.name} · ${c.dataset.cap}`, `Lectura ${c.dataset.read} MB/s · Escritura ${c.dataset.write} MB/s`, `Vida útil ${c.dataset.tbw} TBW`, "¡Listo! Pulsa START"];
  const line = text => { const p = document.createElement("p"); p.textContent = "> " + text; return p; };
  const select = card => { selected = selected === card ? null : card; cards.forEach(c => c.setAttribute("aria-pressed", String(c === selected))); };
  const summary = () => {
    const used = slots.map(byslug).filter(Boolean);
    const gb = used.reduce((a, c) => a + Number(c.dataset.gb), 0);
    const eur = used.reduce((a, c) => a + parseFloat(c.dataset.price.replace(/\./g, "").replace(",", ".")), 0);
    total.textContent = used.length ? `Consola · ${used.length}/4 bahías · ${gb >= 1000 ? (gb / 1000).toLocaleString("es-ES") + " TB" : gb + " GB"} · ${eur.toLocaleString("es-ES", { style: "currency", currency: "EUR" })}` : "Consola · 0/4 bahías";
    cards.forEach(c => c.classList.toggle("is-used", slots.includes(c.dataset.slug)));
  };
  const render = (i, animate) => {
    const bay = bays[i], screen = bay.querySelector("[data-screen]"), card = byslug(slots[i]);
    const insert = bay.querySelector("[data-insert]"), start = bay.querySelector("[data-start]"), buy = bay.querySelector("[data-buy]"), eject = bay.querySelector("[data-eject]");
    (timers.get(i) || []).forEach(clearTimeout); timers.set(i, []);
    screen.replaceChildren();
    bay.classList.toggle("is-on", !!card);
    insert.hidden = !!card; eject.hidden = !card; start.hidden = true; buy.hidden = true;
    if (!card) { const p = document.createElement("p"); p.className = "ssd-empty"; p.textContent = "Inserta una tarjeta"; screen.append(p); return; }
    const lines = bootLines(card);
    const finish = () => { start.hidden = started[i]; buy.hidden = !started[i]; if (started[i]) { buy.href = card.dataset.add; buy.textContent = `Añadir al pedido · ${card.dataset.price}`; } };
    if (started[i]) { lines.slice(0, -1).forEach(l => screen.append(line(l))); screen.append(line("▶ Partida cargada")); finish(); return; }
    lines.forEach((l, n) => {
      const show = () => { screen.append(line(l)); if (n === lines.length - 1) finish(); };
      if (!animate || reduced) show(); else timers.get(i).push(setTimeout(show, 280 * (n + 1)));
    });
  };
  const insertInto = (i, card) => {
    if (!card || slots[i] || slots.includes(card.dataset.slug)) return false;
    slots[i] = card.dataset.slug; started[i] = false; save(); render(i, true); summary(); return true;
  };
  bays.forEach((bay, i) => {
    bay.querySelector("[data-insert]").addEventListener("click", () => { if (insertInto(i, selected)) select(selected); else if (!selected) screen(bay, "Elige primero una tarjeta."); });
    bay.querySelector("[data-eject]").addEventListener("click", () => { slots[i] = null; started[i] = false; save(); render(i, false); summary(); });
    bay.querySelector("[data-start]").addEventListener("click", () => { started[i] = true; render(i, false); bay.querySelector("[data-buy]").focus(); });
    bay.addEventListener("dragover", e => { e.preventDefault(); bay.classList.add("is-over"); });
    bay.addEventListener("dragleave", () => bay.classList.remove("is-over"));
    bay.addEventListener("drop", e => { e.preventDefault(); bay.classList.remove("is-over"); insertInto(i, byslug(e.dataTransfer.getData("text/plain"))); });
  });
  const screen = (bay, msg) => { const s = bay.querySelector("[data-screen]"); if (!bay.classList.contains("is-on")) s.replaceChildren(Object.assign(document.createElement("p"), { className: "ssd-empty", textContent: msg })); };
  cards.forEach(c => { c.draggable = true; c.addEventListener("click", () => select(c)); c.addEventListener("dragstart", e => e.dataTransfer.setData("text/plain", c.dataset.slug)); });
  bays.forEach((_, i) => render(i, false));
  summary();
})();
