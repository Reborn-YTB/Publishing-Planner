// Planner server: serves the planner page and saves video changes to data/videos.js.
// Start it with start.cmd (double-click), or: node server.js [--open]
// No dependencies. Listens on 127.0.0.1 only.
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { exec } = require("child_process");

const ROOT = __dirname;
const PORT = Number(process.env.PLANNER_PORT) || 5179;
const URL = "http://localhost:" + PORT + "/";
const VIDEOS_FILE = path.join(ROOT, "data", "videos.js");
const PROMPT_FILE = path.join(ROOT, "data", "prompt.js");
const OPEN = process.argv.includes("--open");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon"
};
const STATUSES = ["confirmed", "proposed", "original", "moved"];
const FIELD_ORDER = ["id", "date", "title", "status", "score", "note", "instructions"];
const MONTHS = ["January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// ---------- videos.js read / write ----------
function readVideosFile() {
  const src = fs.readFileSync(VIDEOS_FILE, "utf8");
  const sandbox = { window: {} };
  vm.runInNewContext(src, sandbox, { timeout: 1000, filename: "videos.js" });
  const list = sandbox.window.PLANNER && sandbox.window.PLANNER.videos;
  if (!Array.isArray(list)) throw new Error("videos.js does not define window.PLANNER.videos");
  // Keep the comment header written above the data so field docs survive.
  const cut = src.indexOf("window.PLANNER");
  const header = cut > 0 ? src.slice(0, cut) : "";
  return { header: header, videos: JSON.parse(JSON.stringify(list)) };
}

function key(k) { return /^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k); }

function serializeVideo(v) {
  const keys = FIELD_ORDER.filter(function (k) { return v[k] !== undefined; })
    .concat(Object.keys(v).filter(function (k) { return FIELD_ORDER.indexOf(k) < 0 && v[k] !== undefined; }));
  return "{ " + keys.map(function (k) { return key(k) + ": " + JSON.stringify(v[k]); }).join(", ") + " }";
}

function serialize(header, videos) {
  const dated = videos.filter(function (v) { return v.date; })
    .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  const backlog = videos.filter(function (v) { return !v.date; });

  const lines = [];
  let month = "";
  dated.forEach(function (v) {
    const m = v.date.slice(0, 7);
    if (m !== month) {
      if (lines.length) lines.push("");
      month = m;
      lines.push("  // ---- " + MONTHS[Number(m.slice(5, 7)) - 1] + " " + m.slice(0, 4) + " ----");
    }
    lines.push("  " + serializeVideo(v) + ",");
  });
  if (backlog.length) {
    if (lines.length) lines.push("");
    lines.push("  // ---- Backlog (no date) ----");
    backlog.forEach(function (v) { lines.push("  " + serializeVideo(v) + ","); });
  }
  // Drop the trailing comma on the last entry.
  for (let i = lines.length - 1; i >= 0; i--) {
    if (lines[i].endsWith(",")) { lines[i] = lines[i].slice(0, -1); break; }
  }

  const head = header || "// Our channel's videos. See planner/README.md for the fields.\n";
  return head + "window.PLANNER = window.PLANNER || {};\nwindow.PLANNER.videos = [\n" + lines.join("\n") + "\n];\n";
}

function writeAtomic(file, text) {
  const tmp = file + ".tmp";
  fs.writeFileSync(tmp, text, "utf8");
  fs.renameSync(tmp, file);
}

function writeVideosFile(header, videos) {
  writeAtomic(VIDEOS_FILE, serialize(header, videos));
}

// ---------- prompt.js write ----------
function todayIso() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function writePromptFile(template) {
  let header = "// Master prompt copied by right-click > \"Copy prompt\" in the planner. See planner/README.md.\n";
  try {
    const src = fs.readFileSync(PROMPT_FILE, "utf8");
    const cut = src.indexOf("window.PLANNER");
    if (cut > 0) header = src.slice(0, cut);
  } catch (e) { /* new file */ }
  // Template literal keeps the prompt readable in the file; escape what would break it.
  const body = template.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
  const prompt = { updated: todayIso(), template: template };
  writeAtomic(PROMPT_FILE, header +
    "window.PLANNER = window.PLANNER || {};\nwindow.PLANNER.prompt = {\n" +
    "  updated: " + JSON.stringify(prompt.updated) + ",\n" +
    "  template: `" + body + "`\n};\n");
  return prompt;
}

// ---------- operations ----------
// Each change re-reads the file first, so hand edits made meanwhile are kept.
function applyOp(body) {
  const data = readVideosFile();
  const videos = data.videos;
  const idx = videos.findIndex(function (v) { return v.id === body.id; });
  if (idx < 0) return { status: 404, error: "No video with id " + body.id };
  const v = videos[idx];

  switch (body.op) {
    case "status":
      if (STATUSES.indexOf(body.status) < 0) return { status: 400, error: "Unknown status" };
      v.status = body.status;
      break;
    case "move":
      if (body.date !== null && !DATE_RE.test(String(body.date))) return { status: 400, error: "Bad date" };
      if (v.date === body.date) break;
      v.date = body.date;
      if (v.status === "original") v.status = "moved";
      break;
    case "instructions": {
      const text = String(body.instructions == null ? "" : body.instructions).trim();
      if (text.length > 5000) return { status: 400, error: "Instructions are too long" };
      if (text) v.instructions = text; else delete v.instructions;
      break;
    }
    case "remove":
      videos.splice(idx, 1);
      break;
    default:
      return { status: 400, error: "Unknown op" };
  }
  writeVideosFile(data.header, videos);
  return { status: 200, videos: videos };
}

// ---------- HTTP ----------
function send(res, status, body, type) {
  res.writeHead(status, { "Content-Type": type || "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

function readBody(req, cb) {
  let size = 0;
  const chunks = [];
  req.on("data", function (c) {
    size += c.length;
    if (size > 100000) { req.destroy(); return; }
    chunks.push(c);
  });
  req.on("end", function () {
    try { cb(null, JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}")); }
    catch (e) { cb(e); }
  });
}

const server = http.createServer(function (req, res) {
  const urlPath = decodeURIComponent(req.url.split("?")[0]);

  if (urlPath === "/api/ping") return send(res, 200, { ok: true });

  if (urlPath === "/api/videos" && req.method === "POST") {
    return readBody(req, function (err, body) {
      if (err) return send(res, 400, { error: "Bad JSON" });
      try {
        const out = applyOp(body);
        if (out.error) return send(res, out.status, { error: out.error });
        console.log(new Date().toLocaleTimeString() + "  " + body.op + " " + body.id +
          (body.op === "move" ? " -> " + (body.date || "backlog") : body.op === "status" ? " -> " + body.status : ""));
        send(res, 200, { videos: out.videos });
      } catch (e) {
        console.error(e);
        send(res, 500, { error: String(e.message || e) });
      }
    });
  }

  if (urlPath === "/api/prompt" && req.method === "POST") {
    return readBody(req, function (err, body) {
      if (err) return send(res, 400, { error: "Bad JSON" });
      if (typeof body.template !== "string" || !body.template.trim()) return send(res, 400, { error: "The prompt is empty" });
      if (body.template.length > 50000) return send(res, 400, { error: "The prompt is too long" });
      try {
        const prompt = writePromptFile(body.template.replace(/\r\n/g, "\n"));
        console.log(new Date().toLocaleTimeString() + "  master prompt saved");
        send(res, 200, { prompt: prompt });
      } catch (e) {
        console.error(e);
        send(res, 500, { error: String(e.message || e) });
      }
    });
  }

  if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, { error: "Method not allowed" });

  let rel = urlPath.endsWith("/") ? urlPath + "index.html" : urlPath;
  const file = path.resolve(ROOT, "." + path.posix.normalize(rel));
  if (!file.startsWith(ROOT + path.sep)) return send(res, 403, "Forbidden", "text/plain");
  fs.readFile(file, function (err, buf) {
    if (err) return send(res, 404, "Not found", "text/plain");
    send(res, 200, buf, TYPES[path.extname(file).toLowerCase()] || "application/octet-stream");
  });
});

function openBrowser() {
  const cmd = process.platform === "win32" ? 'start "" "' + URL + '"'
    : process.platform === "darwin" ? 'open "' + URL + '"' : 'xdg-open "' + URL + '"';
  exec(cmd);
}

server.on("error", function (e) {
  if (e.code === "EADDRINUSE") {
    console.log("The planner is already running on " + URL);
    if (OPEN) openBrowser();
    setTimeout(function () { process.exit(0); }, 500);
  } else {
    throw e;
  }
});

server.listen(PORT, "127.0.0.1", function () {
  console.log("Planner running on " + URL + "  (close this window to stop)");
  if (OPEN) openBrowser();
});
