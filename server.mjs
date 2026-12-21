import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const publicDir = fileURLToPath(new URL("./docs", import.meta.url));
const port = Number(process.env.PORT || 8080);
const host = process.env.HOST || "127.0.0.1";
const operator = process.env.OASIS_OPERATOR?.trim() || "Буракова Ольга";
const contact = process.env.OASIS_CONTACT?.trim() || "oiburakova@edu.hse.ru";
const metrikaId = process.env.OASIS_METRIKA_ID?.trim() || "";
const signupVersion = "1.0";
const dataFile = resolve(process.env.OASIS_DB || fileURLToPath(new URL("./data/signups.sqlite", import.meta.url)));
const configuredOrigin = process.env.OASIS_ORIGIN ? new URL(process.env.OASIS_ORIGIN).origin : null;
let insert;

if (operator && contact) {
  if (dataFile === publicDir || dataFile.startsWith(publicDir + sep)) {
    throw new Error("OASIS_DB must point outside docs.");
  }
  process.umask(0o077);
  await mkdir(dirname(dataFile), { recursive: true, mode: 0o700 });
  const database = new DatabaseSync(dataFile);
  database.exec(`
    CREATE TABLE IF NOT EXISTS signups (
      email TEXT PRIMARY KEY,
      consent_version TEXT NOT NULL,
      consent_at TEXT NOT NULL
    )
  `);
  insert = database.prepare("INSERT INTO signups VALUES (?, ?, ?) ON CONFLICT(email) DO NOTHING");
}

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
};

const html = (str) => str.replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);

function json(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(data));
}

const limits = new Map();
const period = 60_000;
const addressPattern = /^[^\s@<>]+@[^\s@<>.]+(?:\.[^\s@<>.]+)+$/u;

function takeSlot(address) {
  const now = Date.now();
  for (const [key, record] of limits) {
    if (now >= record.until) limits.delete(key);
  }
  const record = limits.get(address);
  if (!record) {
    if (limits.size >= 3000) return false;
    limits.set(address, { until: now + period, count: 1 });
    return true;
  }
  if (record.count >= 12) return false;
  record.count += 1;
  return true;
}

async function submit(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return json(res, 405, { ok: false });
  }
  if (!insert) return json(res, 503, { ok: false });
  const expectedOrigin = configuredOrigin || `http://${req.headers.host}`;
  if (req.headers.origin !== expectedOrigin || !/^application\/json(?:;|$)/i.test(req.headers["content-type"] || "")) {
    return json(res, 403, { ok: false });
  }
  if (!takeSlot(req.socket.remoteAddress || "")) return json(res, 429, { ok: false });

  const chunks = [];
  let length = 0;
  let payload;
  try {
    for await (const chunk of req.iterator({ destroyOnReturn: false })) {
      length += chunk.length;
      if (length > 4096) {
        res.setHeader("Connection", "close");
        return json(res, 413, { ok: false });
      }
      chunks.push(chunk);
    }
    payload = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return json(res, 400, { ok: false });
  }
  const email = typeof payload?.email === "string" ? payload.email.trim() : "";
  if (payload?.consent !== true || email.length > 254 || !addressPattern.test(email)) {
    return json(res, 422, { ok: false });
  }
  // DNS domains have case-insensitive names. Preserve the local part as submitted.
  const at = email.lastIndexOf("@");
  const canonical = email.slice(0, at + 1) + email.slice(at + 1).toLowerCase();
  insert.run(canonical, signupVersion, new Date().toISOString());
  return json(res, 200, { ok: true });
}

const server = createServer({ requestTimeout: 15_000 }, async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  try {
    const url = new URL(req.url || "/", "http://localhost");
    if (url.pathname === "/api/signup") return await submit(req, res);
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.setHeader("Allow", "GET, HEAD");
      return json(res, 405, { ok: false });
    }
    const pathname = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
    const file = resolve(publicDir, "." + pathname);
    const contentType = contentTypes[extname(file)];
    if (!file.startsWith(publicDir + sep) || !contentType) return json(res, 404, { ok: false });
    let content = await readFile(file);
    if (pathname === "/index.html") {
      let markup = content.toString("utf8");
      if (insert) markup = markup.replace('data-endpoint=""', 'data-endpoint="/api/signup"');
      if (/^\d+$/.test(metrikaId)) markup = markup.replace('data-metrika-id=""', `data-metrika-id="${metrikaId}"`);
      content = Buffer.from(markup);
    }
    if (pathname === "/signup.html" && insert) {
      content = Buffer.from(content.toString("utf8")
        .replace(/<span data-operator>.*?<\/span>/, () => html(operator))
        .replace(/<span data-contact>.*?<\/span>/, () => html(contact)));
    }
    res.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": content.length,
      "Cache-Control": extname(file) === ".html" ? "no-cache" : "public, max-age=3600",
    });
    res.end(req.method === "HEAD" ? undefined : content);
  } catch (error) {
    const status = error.code === "ENOENT" || error.code === "EISDIR" ? 404 : error instanceof URIError ? 400 : 500;
    if (!res.headersSent) json(res, status, { ok: false });
    else res.end();
  }
});

server.listen(port, host, () => {
  console.log(`Оазис: http://${host}:${server.address().port}`);
  console.log(insert ? "Форма подключена к SQLite." : "Предпросмотр. Для приёма заявок задайте OASIS_OPERATOR и OASIS_CONTACT.");
});