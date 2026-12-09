(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const feed = $("#logFeed");
  const map = $(".map-svg");
  const mainRoute = $("#mainRoute");
  const routeDefault = mainRoute.getAttribute("d");
  const altRoute = $("#altRoute").getAttribute("d");
  const timers = new Set();
  const baseline = {
    incidents: 3, fleet: 12, water: [8420, 5180, 1240], kits: [240, 96, 32],
    camp: [68, 42, 81, 93], flood: false, block: false, dispatched: false
  };
  let state = JSON.parse(JSON.stringify(baseline));
  let paused = false;
  const feedItems = [
    ["MONITOR", "River gauge at Kaziranga reporting 82% alert threshold.", ""],
    ["INVENTORY", "Guwahati Central can cover 74% of Bokakhat water and medical demand.", "inventory"],
    ["ROUTING", "Three safe corridors computed. NH-37 diversion adds 11 min.", "routing"],
    ["DISPATCH", "AT-2048 assigned to Truck AS-07 · 2,400 L water + 48 medical kits.", "dispatch"],
    ["MONITOR", "Road sensor at Kaliabor reports a partial washout on NH-37.", ""],
    ["ROUTING", "AS-12 rerouted via NH-715. ETA updated to 15:24.", "routing"],
    ["INVENTORY", "Tezpur North reserve remains available for secondary dispatch.", "inventory"],
    ["DISPATCH", "Drone DR-03 carrying 12 emergency medical kits to Kaliabor Hub.", "dispatch"]
  ];
  let feedIndex = 0;

  function log(agent, message, kind) {
    const item = document.createElement("div");
    item.className = "log-entry";
    const time = new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
    const who = document.createElement("div");
    who.className = "log-agent " + (kind || agent.toLowerCase());
    who.textContent = agent + " AGENT";
    const body = document.createElement("div");
    body.className = "log-msg";
    body.textContent = message;
    const content = document.createElement("div");
    content.append(who, body);
    const stamp = document.createElement("div");
    stamp.className = "log-time";
    stamp.textContent = time;
    item.append(stamp, content);
    feed.prepend(item);
    while (feed.children.length > 10) feed.lastElementChild.remove();
  }
  function toast(message) {
    const node = $("#toast");
    node.textContent = message;
    node.classList.add("show");
    clearTimeout(window.atlasToastTimer);
    window.atlasToastTimer = setTimeout(() => node.classList.remove("show"), 3000);
  }
  function later(callback, delay) {
    const timer = setTimeout(() => { timers.delete(timer); callback(); }, delay);
    timers.add(timer);
  }
  function render() {
    $("#incidents").textContent = String(state.incidents).padStart(2, "0");
    $("#incidents").classList.toggle("incident-active", state.incidents > baseline.incidents);
    $("#fleet").innerHTML = state.fleet + ' <span style="font-size:11px;color:#73817e;font-weight:500">/ 18</span>';
    $$(".table-wrap .table-row").forEach((row, i) => {
      const stocks = $$(".stock", row);
      const capacity = [10000, 10000, 7000][i];
      const pct = Math.max(0, Math.min(100, Math.round(state.water[i] / capacity * 100)));
      stocks[0].innerHTML = state.water[i].toLocaleString("en-IN") + ' L<div class="stock-bar ' + (pct < 25 ? "low" : "") + '"><i style="width:' + pct + '%"></i></div>';
      stocks[1].textContent = state.kits[i] + " kits";
      const status = $(".status", row);
      const low = pct < 25;
      status.textContent = low ? "LOW STOCK" : "OPERATIONAL";
      status.classList.toggle("wait", low);
    });
    $$(".camp-row").forEach((row, i) => {
      const value = state.camp[i];
      $(".camp-demand", row).innerHTML = value + '%<div class="demand-label">COVERED</div>';
      $(".progress i", row).style.width = value + "%";
    });
    if (state.flood || state.block) {
      $("#status2048").textContent = "REROUTED";
      $("#status2048").className = "status wait";
      $("#eta2048").textContent = state.flood && state.block ? "15:16" : "15:09";
      $("#status2049").textContent = "ROUTE CHECK";
      $("#status2049").className = "status wait";
    } else {
      $("#status2048").textContent = "IN TRANSIT";
      $("#status2048").className = "status transit";
      $("#eta2048").textContent = "15:09";
      $("#status2049").textContent = "IN TRANSIT";
      $("#status2049").className = "status transit";
    }
    $("#status2050").textContent = state.dispatched ? "DISPATCHED" : "EN ROUTE";
    $("#status2050").className = state.dispatched ? "status transit" : "status";
    $("#deliveryCount").textContent = state.dispatched ? "4 ACTIVE ROUTES" : "3 ACTIVE ROUTES";
    map.classList.toggle("scenario-flood", state.flood);
    map.classList.toggle("scenario-block", state.block);
    mainRoute.setAttribute("d", state.flood || state.block ? altRoute : routeDefault);
    $("#altRoute").style.opacity = state.flood || state.block ? ".28" : ".65";
  }
  function startFlood() {
    if (state.flood) return toast("Flash flood scenario is already active.");
    state.flood = true;
    state.incidents += 1;
    state.fleet = Math.min(18, state.fleet + 1);
    state.water[0] = Math.max(0, state.water[0] - 320);
    state.kits[0] = Math.max(0, state.kits[0] - 24);
    state.camp[0] = Math.max(0, state.camp[0] - 16);
    render();
    log("MONITOR", "Flash flood warning received upstream of Kaziranga. River level is rising.");
    later(() => log("INVENTORY", "Bokakhat demand increased. Allocated 320 L water and 24 medical kits from Guwahati.", "inventory"), 450);
    later(() => log("ROUTING", "Flood perimeter added to avoid zones. NH-37 eastbound is unsafe; alternate route selected.", "routing"), 950);
    later(() => log("DISPATCH", "AS-07 rerouted via NH-715. Camp contact notified; drone sent to scout the corridor.", "dispatch"), 1450);
    toast("Flash flood simulated · routes and inventory updated.");
  }
  function blockHighway() {
    if (state.block) return toast("Highway closure scenario is already active.");
    state.block = true;
    state.incidents += 1;
    state.water[1] = Math.max(0, state.water[1] - 500);
    state.kits[1] = Math.max(0, state.kits[1] - 12);
    state.camp[1] = Math.max(0, state.camp[1] - 7);
    render();
    log("MONITOR", "Road authority reports a new closure on NH-37 near Kaliabor.");
    later(() => log("INVENTORY", "Tezpur North reserve allocated to cover Kaliabor delivery delay.", "inventory"), 450);
    later(() => log("ROUTING", "NH-37-KL marked unsafe. Recalculating AS-07 route around the blocked segment.", "routing"), 950);
    later(() => log("DISPATCH", "AS-07 rerouted. New ETA 15:16; delivery order and camp have been updated.", "dispatch"), 1450);
    toast("Highway closure simulated · fleet rerouting.");
  }
  function dispatchRelief() {
    if (state.dispatched) return toast("A relief dispatch is already active.");
    const source = state.water[0] >= 600 ? 0 : state.water[1] >= 600 ? 1 : -1;
    if (source < 0) return toast("Not enough water stock for another dispatch.");
    state.dispatched = true;
    state.fleet = Math.min(18, state.fleet + 1);
    state.water[source] -= 600;
    state.kits[source] = Math.max(0, state.kits[source] - 8);
    state.camp[2] = Math.min(100, state.camp[2] + 12);
    render();
    log("DISPATCH", "New order AT-2051 created from " + (source === 0 ? "Guwahati Central" : "Tezpur North") + ": 600 L water and 8 medical kits.", "dispatch");
    later(() => log("ROUTING", "Safest available corridor assigned. Live route monitoring enabled.", "routing"), 500);
    later(() => log("INVENTORY", "Stock reserved and warehouse totals updated.", "inventory"), 1000);
    toast("Relief order AT-2051 dispatched.");
  }
  function resetSimulation() {
    for (const timer of timers) clearTimeout(timer);
    timers.clear();
    state = JSON.parse(JSON.stringify(baseline));
    render();
    log("DISPATCH", "Simulation reset. All vehicles, supplies, and routes restored to baseline.", "dispatch");
    toast("Simulation reset to baseline.");
  }
  function selectLayer(layer, button) {
    $$(".map-chip[data-layer]").forEach(node => node.classList.remove("on"));
    button.classList.add("on");
    map.classList.toggle("hide-hazards", layer === "vehicles");
    map.classList.toggle("hide-vehicles", layer === "hazards");
    toast(layer === "all" ? "All map layers visible." : layer[0].toUpperCase() + layer.slice(1) + " layer selected.");
  }
  $("#incidentBtn").addEventListener("click", startFlood);
  $("#blockBtn").addEventListener("click", blockHighway);
  $("#dispatchBtn").addEventListener("click", dispatchRelief);
  $("#resetBtn").addEventListener("click", resetSimulation);
  $$(".map-chip[data-layer]").forEach(button => button.addEventListener("click", () => selectLayer(button.dataset.layer, button)));
  $("#pauseLog").addEventListener("click", event => {
    paused = !paused;
    event.currentTarget.textContent = paused ? "▶  RESUME" : "Ⅱ  PAUSE";
    toast(paused ? "Agent feed paused." : "Agent feed resumed.");
  });
  feedItems.slice(0, 6).forEach(item => log(item[0], item[1], item[2] || "monitor"));
  render();
  setInterval(() => {
    if (paused) return;
    const item = feedItems[feedIndex++ % feedItems.length];
    log(item[0], item[1], item[2] || "monitor");
  }, 6500);
  setInterval(() => {
    $("#clock").textContent = new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date()).toUpperCase() + " IST";
  }, 30000);
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
  }
})();

