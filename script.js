const INF = 1e9;
const $ = (id) => document.getElementById(id);
const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

/* ---------- algorithms (work on an adjacency list: adj[u] = [[v,w],...]) ---------- */
function push(h, x) {
  h.push(x);
  let i = h.length - 1;
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (h[p][0] <= h[i][0]) break;
    [h[p], h[i]] = [h[i], h[p]];
    i = p;
  }
}

function pop(h) {
  const top = h[0],
    last = h.pop();
  if (h.length) {
    h[0] = last;
    let i = 0;
    for (;;) {
      const l = 2 * i + 1,
        r = l + 1;
      let m = i;
      if (l < h.length && h[l][0] < h[m][0]) m = l;
      if (r < h.length && h[r][0] < h[m][0]) m = r;
      if (m === i) break;
      [h[m], h[i]] = [h[i], h[m]];
      i = m;
    }
  }
  return top;
}

function dijkstra(adj, s, t) {
  const t0 = performance.now(),
    V = adj.length,
    d = new Array(V).fill(INF),
    prev = new Int32Array(V).fill(-1),
    done = new Uint8Array(V),
    order = [],
    h = [];
  d[s] = 0;
  push(h, [0, s]);
  while (h.length) {
    const [du, u] = pop(h);
    if (done[u]) continue;
    done[u] = 1;
    order.push(u);
    if (u === t) break;
    for (const [v, w] of adj[u]) {
      if (du + w < d[v]) {
        d[v] = du + w;
        prev[v] = u;
        push(h, [d[v], v]);
      }
    }
  }
  const path = [];
  if (d[t] < INF) {
    for (let u = t; u !== -1; u = prev[u]) path.push(u);
  }
  return { dist: d[t], path: path.reverse(), order, work: order.length, ms: performance.now() - t0 };
}

function floyd(adj) {
  const t0 = performance.now(),
    V = adj.length,
    D = new Int32Array(V * V).fill(INF),
    N = new Int32Array(V * V).fill(-1);
  for (let i = 0; i < V; i++) {
    D[i * V + i] = 0;
    N[i * V + i] = i;
    for (const [v, w] of adj[i]) {
      D[i * V + v] = w;
      N[i * V + v] = v;
    }
  }
  for (let k = 0; k < V; k++) {
    const kr = k * V;
    for (let i = 0; i < V; i++) {
      const ir = i * V,
        dik = D[ir + k];
      if (dik >= INF) continue;
      for (let j = 0; j < V; j++) {
        const nd = dik + D[kr + j];
        if (nd < D[ir + j]) {
          D[ir + j] = nd;
          N[ir + j] = N[ir + k];
        }
      }
    }
  }
  return { D, N, V, work: V * V * V, ms: performance.now() - t0 };
}

function fwPath(F, s, t) {
  if (F.D[s * F.V + t] >= INF) return [];
  const p = [s];
  while (s !== t) {
    s = F.N[s * F.V + t];
    p.push(s);
  }
  return p;
}

/* ---------- maze ---------- */
let M = null,
  results = {},
  anim = 0;

function makeMaze(n, loopPct) {
  const g = new Uint8Array(n * n).fill(1),
    stack = [[1, 1]];
  g[n + 1] = 0;
  while (stack.length) {
    const [x, y] = stack[stack.length - 1],
      opts = [];
    for (const [dx, dy] of [
      [2, 0],
      [-2, 0],
      [0, 2],
      [0, -2],
    ]) {
      const nx = x + dx,
        ny = y + dy;
      if (nx > 0 && ny > 0 && nx < n - 1 && ny < n - 1 && g[ny * n + nx]) opts.push([dx, dy]);
    }
    if (!opts.length) {
      stack.pop();
      continue;
    }
    const [dx, dy] = opts[Math.floor(Math.random() * opts.length)];
    g[(y + dy / 2) * n + x + dx / 2] = 0;
    g[(y + dy) * n + x + dx] = 0;
    stack.push([x + dx, y + dy]);
  }
  // knock out some walls so several routes exist
  const tries = Math.floor((n * n * loopPct) / 100);
  for (let i = 0; i < tries; i++) {
    const x = 1 + Math.floor(Math.random() * (n - 2)),
      y = 1 + Math.floor(Math.random() * (n - 2));
    if (g[y * n + x] && ((!g[y * n + x - 1] && !g[y * n + x + 1]) || (!g[(y - 1) * n + x] && !g[(y + 1) * n + x]))) {
      g[y * n + x] = 0;
    }
  }
  const id = new Int32Array(n * n).fill(-1),
    cells = [];
  for (let i = 0; i < n * n; i++) {
    if (!g[i]) {
      id[i] = cells.length;
      cells.push(i);
    }
  }
  const adj = cells.map((c) => {
    const a = [];
    for (const o of [1, -1, n, -n]) {
      const v = id[c + o];
      if (v >= 0) a.push([v, 1]);
    }
    return a;
  });
  return { n, g, id, cells, adj, s: id[n + 1], t: id[(n - 2) * n + n - 2], vis: new Uint8Array(cells.length), path: [] };
}

function drawMaze() {
  const cv = $("cv"),
    ctx = cv.getContext("2d"),
    n = M.n,
    cs = Math.floor(560 / n);
  cv.width = cv.height = cs * n;
  ctx.fillStyle = css("--wall");
  ctx.fillRect(0, 0, cv.width, cv.height);
  const floor = css("--panel"),
    vis = css("--visit"),
    pc = css("--path");
  M.cells.forEach((c, i) => {
    ctx.fillStyle = M.vis[i] ? vis : floor;
    ctx.fillRect((c % n) * cs, Math.floor(c / n) * cs, cs, cs);
  });
  if (M.path.length) {
    ctx.strokeStyle = pc;
    ctx.lineWidth = Math.max(2, cs * 0.45);
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.beginPath();
    M.path.forEach((u, i) => {
      const c = M.cells[u],
        x = ((c % n) + 0.5) * cs,
        y = (Math.floor(c / n) + 0.5) * cs;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.stroke();
  }
  for (const [u, col] of [
    [M.s, "#2fa36b"],
    [M.t, "#d9382c"],
  ]) {
    const c = M.cells[u];
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(((c % n) + 0.5) * cs, (Math.floor(c / n) + 0.5) * cs, cs * 0.38, 0, 7);
    ctx.fill();
  }
}

function newMaze() {
  cancelAnimationFrame(anim);
  M = makeMaze(+$("size").value, +$("loops").value);
  results = {};
  showRes();
  drawMaze();
}

function showRes() {
  const rows = Object.entries(results);
  if (!rows.length) {
    $("res").innerHTML = "<tr><td>Run an algorithm to see results.</td></tr>";
    return;
  }
  const mx = Math.max(...rows.map((r) => r[1].ms), 0.001);
  $("res").innerHTML =
    "<tr><th>Algorithm</th><th>Time</th><th>Route length</th><th>Work done</th><th>Time bar</th></tr>" +
    rows
      .map(
        ([k, r]) =>
          `<tr><td>${k}</td><td>${r.ms.toFixed(2)} ms</td><td>${r.dist} steps</td><td>${r.work.toLocaleString()} ${r.unit}</td><td><div class="bw"><i style="width:${Math.max(3, (r.ms / mx) * 100)}%;background:${k === "Dijkstra" ? "var(--accent)" : "var(--path)"}"></i></div></td></tr>`
      )
      .join("");
}

function runD(animate) {
  const r = dijkstra(M.adj, M.s, M.t);
  results["Dijkstra"] = { ms: r.ms, dist: r.dist, work: r.work, unit: "cells explored" };
  showRes();
  M.vis.fill(0);
  M.path = [];
  if (!animate) {
    r.order.forEach((u) => (M.vis[u] = 1));
    M.path = r.path;
    drawMaze();
    return;
  }
  let i = 0;
  const step = Math.max(2, Math.ceil(r.order.length / 90));
  (function f() {
    for (let k = 0; k < step && i < r.order.length; k++) M.vis[r.order[i++]] = 1;
    if (i >= r.order.length) M.path = r.path;
    drawMaze();
    if (i < r.order.length) anim = requestAnimationFrame(f);
  })();
}

function runF(animate) {
  cancelAnimationFrame(anim);
  const F = floyd(M.adj),
    p = fwPath(F, M.s, M.t);
  results["Floyd-Warshall"] = { ms: F.ms, dist: p.length - 1, work: F.work, unit: "relaxations" };
  showRes();
  M.vis.fill(0);
  M.path = [];
  if (!animate) {
    M.path = p;
    drawMaze();
    return;
  }
  let i = 1;
  (function f() {
    M.path = p.slice(0, i);
    i += Math.max(1, Math.ceil(p.length / 60));
    drawMaze();
    if (i < p.length + Math.ceil(p.length / 60)) anim = requestAnimationFrame(f);
    else {
      M.path = p;
      drawMaze();
    }
  })();
}

$("gen").onclick = newMaze;
$("size").onchange = newMaze;
$("loops").onchange = newMaze;
$("runD").onclick = () => {
  cancelAnimationFrame(anim);
  runD(true);
};
$("runF").onclick = () => runF(true);
$("cmp").onclick = () => {
  cancelAnimationFrame(anim);
  runF(false);
  runD(false);
};
$("bench").onclick = () => {
  const t = $("benchT");
  t.innerHTML = "<tr><td>Running…</td></tr>";
  setTimeout(() => {
    let h = "<tr><th>Maze</th><th>Nodes</th><th>Dijkstra</th><th>Floyd-Warshall</th></tr>";
    for (const n of [11, 17, 23, 31]) {
      const m = makeMaze(n, 8),
        d = dijkstra(m.adj, m.s, m.t),
        f = floyd(m.adj);
      h += `<tr><td>${n} × ${n}</td><td>${m.cells.length}</td><td>${d.ms.toFixed(2)} ms</td><td>${f.ms.toFixed(1)} ms</td></tr>`;
    }
    t.innerHTML = h;
  }, 30);
};

/* ---------- weighted graph ---------- */
let G = null;

function newGraph() {
  const n = 8,
    L = "ABCDEFGH".split(""),
    pos = [],
    w = {};
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.3;
    pos.push([280 + 215 * Math.cos(a) * (0.8 + Math.random() * 0.2), 200 + 150 * Math.sin(a) * (0.8 + Math.random() * 0.2)]);
  }
  const edges = [],
    has = (a, b) => edges.some((e) => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a));
  const add = (a, b) => {
    if (a !== b && !has(a, b)) edges.push([a, b, 2 + Math.floor(Math.random() * 19)]);
  };
  for (let i = 0; i < n; i++) add(i, (i + 1) % n);
  for (let k = 0; k < 6; k++) add(Math.floor(Math.random() * n), Math.floor(Math.random() * n));
  const adj = L.map(() => []);
  edges.forEach(([a, b, c]) => {
    adj[a].push([b, c]);
    adj[b].push([a, c]);
  });
  G = { n, L, pos, edges, adj, path: [] };
  for (const id of ["gs", "gt"]) $(id).innerHTML = L.map((l, i) => `<option value="${i}">${l}</option>`).join("");
  $("gt").value = 4;
  $("fwT").innerHTML = "";
  $("gtxt").textContent = "Numbers on the edges are distances.";
  drawGraph();
}

function drawGraph() {
  const ctx = $("gc").getContext("2d"),
    pc = css("--path"),
    ink = css("--ink"),
    line = css("--line"),
    panel = css("--panel");
  ctx.clearRect(0, 0, 560, 400);
  ctx.font = "600 13px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const onPath = (a, b) => {
    for (let i = 0; i < G.path.length - 1; i++) {
      const p = G.path[i],
        q = G.path[i + 1];
      if ((p === a && q === b) || (p === b && q === a)) return true;
    }
    return false;
  };
  for (const [a, b, c] of G.edges) {
    const hot = onPath(a, b),
      [x1, y1] = G.pos[a],
      [x2, y2] = G.pos[b];
    ctx.strokeStyle = hot ? pc : line;
    ctx.lineWidth = hot ? 5 : 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    const mx = (x1 + x2) / 2,
      my = (y1 + y2) / 2;
    ctx.fillStyle = panel;
    ctx.fillRect(mx - 12, my - 10, 24, 20);
    ctx.fillStyle = hot ? pc : ink;
    ctx.fillText(c, mx, my);
  }
  G.pos.forEach(([x, y], i) => {
    const on = G.path.includes(i);
    ctx.fillStyle = on ? pc : panel;
    ctx.strokeStyle = on ? pc : ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = on ? "#fff" : ink;
    ctx.font = "700 15px sans-serif";
    ctx.fillText(G.L[i], x, y + 1);
    ctx.font = "600 13px sans-serif";
  });
}

function runGraph() {
  const s = +$("gs").value,
    t = +$("gt").value,
    d = dijkstra(G.adj, s, t),
    F = floyd(G.adj),
    fp = fwPath(F, s, t);
  G.path = d.path;
  drawGraph();
  const names = d.path.map((i) => G.L[i]).join(" → ");
  $("gtxt").textContent =
    d.dist < INF
      ? `Shortest route: ${names}. Total distance ${d.dist}. Floyd-Warshall agrees: ${F.D[s * F.V + t]}.`
      : "No route between these nodes.";
  const pairs = new Set();
  for (let i = 0; i < fp.length - 1; i++) pairs.add(fp[i] + "-" + fp[i + 1]);
  let h = "<tr><th></th>" + G.L.map((l) => `<th>${l}</th>`).join("") + "</tr>";
  for (let i = 0; i < G.n; i++) {
    h += `<tr><th>${G.L[i]}</th>`;
    for (let j = 0; j < G.n; j++) {
      const v = F.D[i * G.n + j];
      h += `<td class="${i === s && j === t ? "t" : pairs.has(i + "-" + j) ? "p" : ""}">${v >= INF ? "∞" : v}</td>`;
    }
    h += "</tr>";
  }
  $("fwT").innerHTML = h;
}

$("ng").onclick = newGraph;
$("gr").onclick = runGraph;

/* ---------- tabs ---------- */
function tab(m) {
  $("maze").hidden = !m;
  $("graph").hidden = m;
  $("tabM").className = m ? "on" : "";
  $("tabG").className = m ? "" : "on";
  if (m) drawMaze();
  else drawGraph();
}

$("tabM").onclick = () => tab(true);
$("tabG").onclick = () => tab(false);

matchMedia("(prefers-color-scheme:dark)").addEventListener("change", () => {
  M && drawMaze();
  G && drawGraph();
});

newMaze();
newGraph();
