const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
let nodemailer = null;
try { nodemailer = require("nodemailer"); } catch {}

const root = __dirname;
const port = Number(process.env.PORT || 3000);
const accountsFile = path.join(root, "accounts.json");
const sessions = new Map();
const resetCodes = new Map();
const verificationCodes = new Map();
const activeViews = new Map();
const statsFile = path.join(root, "movie-stats.json");

function readStats() {
  try { return JSON.parse(fs.readFileSync(statsFile, "utf8")); }
  catch { return {}; }
}
function writeStats(stats) {
  fs.writeFileSync(statsFile, JSON.stringify(stats, null, 2), "utf8");
}

function readAccounts() {
  try { return JSON.parse(fs.readFileSync(accountsFile, "utf8")); }
  catch { return []; }
}
function writeAccounts(accounts) {
  fs.writeFileSync(accountsFile, JSON.stringify(accounts, null, 2), "utf8");
}
function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  return { hash, salt };
}
function verifyPassword(password, account) {
  const check = crypto.pbkdf2Sync(password, account.salt, 100000, 64, "sha512").toString("hex");
  return crypto.timingSafeEqual(Buffer.from(check, "hex"), Buffer.from(account.passwordHash, "hex"));
}
function sendJson(response, status, value) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  response.end(JSON.stringify(value));
}
async function readJson(request) {
  let body = "";
  for await (const chunk of request) body += chunk;
  if (!body) return {};
  try { return JSON.parse(body); } catch { return null; }
}
function bearerToken(request) {
  const authorization = request.headers.authorization || "";
  return authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
}
function accountFromRequest(request) {
  const accountId = sessions.get(bearerToken(request));
  if (!accountId) return null;
  return readAccounts().find(account => account.id === accountId) || null;
}
function accountPublic(account) {
  return account ? { id: account.id, name: account.name, email: account.email, verified: true, favorites: account.favorites || [], watchLater: account.watchLater || [] } : null;
}
async function sendEmailCode(email, code, subject) {
  if (!nodemailer || !process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) return false;
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
  await transport.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: email,
    subject,
    text: `کۆدی NOBLE MOVIES: ${code}\nئەم کۆدە بۆ ١٠ خولەک کار دەکات.`,
    html: `<p>کۆدی NOBLE MOVIES:</p><h2>${code}</h2><p>ئەم کۆدە بۆ ١٠ خولەک کار دەکات.</p>`
  });
  return true;
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);

  if (url.pathname === "/api/request-email-verification" && request.method === "POST") {
    const body = await readJson(request);
    if (!body) return sendJson(response, 400, { error: "داتاکەی JSON دروست نیە." });
    const email = String(body.email || "").trim().toLowerCase();
    if (!/^[a-z0-9._%+-]+@gmail\.com$/.test(email)) return sendJson(response, 400, { error: "تەنها Gmail قبوڵ دەکرێت." });
    if (readAccounts().some(account => account.email === email)) return sendJson(response, 409, { error: "ئەم Gmail ــە پێشتر تۆمار کراوە." });
    const code = String(crypto.randomInt(100000, 1000000));
    verificationCodes.set(email, { code, expires: Date.now() + 10 * 60 * 1000 });
    let sent = false;
    try { sent = await sendEmailCode(email, code, "کۆدی پشتڕاستکردنی NOBLE MOVIES"); } catch {}
    return sendJson(response, 200, { ok: true, sent, devCode: sent || process.env.NODE_ENV === "production" ? undefined : code });
  }

  if (url.pathname === "/api/signup" && request.method === "POST") {
    const body = await readJson(request);
    if (!body) return sendJson(response, 400, { error: "داتاکەی JSON دروست نیە." });
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const verificationCode = String(body.verificationCode || "").trim();
    if (name.length < 2) return sendJson(response, 400, { error: "ناوی تەواو کەمتر لە ٢ پیتە." });
    if (!/^[a-z0-9._%+-]+@gmail\.com$/.test(email)) return sendJson(response, 400, { error: "تەنها پۆستەخانەی Gmail ــی دروست قبوڵ دەکرێت (@gmail.com)." });
    if (password.length < 6) return sendJson(response, 400, { error: "وشەی نهێنی دەبێت لانیکەم ٦ پیت بێت." });
    const verification = verificationCodes.get(email);
    if (!verification || verification.expires < Date.now() || verification.code !== verificationCode) {
      return sendJson(response, 400, { error: "کۆدی پشتڕاستکردنی Gmail ــەکە هەڵەیە یان بەسەرچووە." });
    }
    const accounts = readAccounts();
    if (accounts.some(account => account.email === email)) return sendJson(response, 409, { error: "ئەم ئیمەیلە پێشتر تۆمار کراوە." });
    const credential = hashPassword(password);
    const account = { id: crypto.randomUUID(), name, email, passwordHash: credential.hash, salt: credential.salt, verified: true, favorites: [], watchLater: [], createdAt: new Date().toISOString() };
    accounts.push(account);
    writeAccounts(accounts);
    verificationCodes.delete(email);
    const token = crypto.randomBytes(32).toString("hex");
    sessions.set(token, account.id);
    return sendJson(response, 201, { token, account: accountPublic(account) });
  }

  if (url.pathname === "/api/login" && request.method === "POST") {
    const body = await readJson(request);
    if (!body) return sendJson(response, 400, { error: "داتاکەی JSON دروست نیە." });
    const loginEmail = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!/^[a-z0-9._%+-]+@gmail\.com$/.test(loginEmail)) return sendJson(response, 400, { error: "تەنها پۆستەخانەی Gmail ــی دروست قبوڵ دەکرێت (@gmail.com)." });
    const account = readAccounts().find(item => item.email === loginEmail);
    if (!account || !verifyPassword(password, account)) return sendJson(response, 401, { error: "ئیمەیل یان وشەی نهێنی هەڵەیە." });
    const token = crypto.randomBytes(32).toString("hex");
    sessions.set(token, account.id);
    return sendJson(response, 200, { token, account: accountPublic(account) });
  }

  if (url.pathname === "/api/forgot-password" && request.method === "POST") {
    const body = await readJson(request);
    if (!body) return sendJson(response, 400, { error: "داتاکەی JSON دروست نیە." });
    const email = String(body.email || "").trim().toLowerCase();
    if (!/^[a-z0-9._%+-]+@gmail\.com$/.test(email)) return sendJson(response, 400, { error: "تەنها Gmail قبوڵ دەکرێت." });
    const account = readAccounts().find(item => item.email === email);
    if (account) {
      const code = String(crypto.randomInt(100000, 1000000));
      resetCodes.set(email, { code, expires: Date.now() + 10 * 60 * 1000 });
      let sent = false;
      try { sent = await sendEmailCode(email, code, "کۆدی گۆڕینی وشەی نهێنی NOBLE MOVIES"); } catch {}
      return sendJson(response, 200, { ok: true, sent, devCode: sent || process.env.NODE_ENV === "production" ? undefined : code });
    }
    return sendJson(response, 200, { ok: true });
  }

  if (url.pathname === "/api/reset-password" && request.method === "POST") {
    const body = await readJson(request);
    if (!body) return sendJson(response, 400, { error: "داتاکەی JSON دروست نیە." });
    const email = String(body.email || "").trim().toLowerCase();
    const code = String(body.code || "").trim();
    const password = String(body.password || "");
    const reset = resetCodes.get(email);
    if (!reset || reset.expires < Date.now() || reset.code !== code) return sendJson(response, 400, { error: "کۆدی گۆڕانەوە هەڵەیە یان بەسەرچووە." });
    if (password.length < 6) return sendJson(response, 400, { error: "وشەی نهێنی نوێ دەبێت لانیکەم ٦ پیت بێت." });
    const accounts = readAccounts();
    const account = accounts.find(item => item.email === email);
    if (!account) return sendJson(response, 404, { error: "Hەژمار نەدۆزرایەوە." });
    const credential = hashPassword(password);
    account.passwordHash = credential.hash;
    account.salt = credential.salt;
    writeAccounts(accounts);
    resetCodes.delete(email);
    return sendJson(response, 200, { ok: true });
  }

  if (url.pathname === "/api/account/list" && request.method === "PATCH") {
    const account = accountFromRequest(request);
    if (!account) return sendJson(response, 401, { error: "چونەژوورەوە پێویستە." });
    const body = await readJson(request);
    if (!body) return sendJson(response, 400, { error: "داتاکەی JSON دروست نیە." });
    const accounts = readAccounts();
    const current = accounts.find(item => item.id === account.id);
    if (!current) return sendJson(response, 404, { error: "Hەژمار نەدۆزرایەوە." });
    if (Array.isArray(body.favorites)) current.favorites = body.favorites.filter((title, index, list) => typeof title === "string" && list.indexOf(title) === index);
    if (Array.isArray(body.watchLater)) current.watchLater = body.watchLater.filter((title, index, list) => typeof title === "string" && list.indexOf(title) === index);
    writeAccounts(accounts);
    return sendJson(response, 200, { account: accountPublic(current) });
  }

  if (url.pathname === "/api/me" && request.method === "GET") {
    const account = accountFromRequest(request);
    return account ? sendJson(response, 200, { account: accountPublic(account) }) : sendJson(response, 401, { error: "چونەژوورەوە پێویستە." });
  }

  if (url.pathname === "/api/logout" && request.method === "POST") {
    sessions.delete(bearerToken(request));
    return sendJson(response, 200, { ok: true });
  }

  if (url.pathname === "/api/movie/view" && request.method === "POST") {
    const body = await readJson(request);
    if (!body || !body.title) return sendJson(response, 400, { error: "ناوی فیلم پێویستە." });
    const title = String(body.title).trim();
    const action = String(body.action || "heartbeat");
    const viewer = String(body.viewer || request.headers["x-forwarded-for"] || request.socket.remoteAddress || "anonymous");
    const now = Date.now();
    if (action === "start") {
      const stats = readStats();
      const record = stats[title] || { views: 0 };
      if (!activeViews.has(viewer)) record.views += 1;
      activeViews.set(viewer, { title, lastSeen: now });
      stats[title] = record;
      writeStats(stats);
    } else if (action === "heartbeat") {
      if (activeViews.has(viewer)) activeViews.get(viewer).lastSeen = now;
    } else if (action === "end") {
      activeViews.delete(viewer);
    }
    for (const [key, record] of activeViews) if (record.lastSeen + 45000 < now) activeViews.delete(key);
    const stats = readStats();
    const active = [...activeViews.values()].filter(item => item.title === title).length;
    return sendJson(response, 200, { views: (stats[title] && stats[title].views) || 0, active });
  }

  if (url.pathname.startsWith("/api/movie/stats/") && request.method === "GET") {
    const title = decodeURIComponent(url.pathname.slice("/api/movie/stats/".length));
    const now = Date.now();
    for (const [key, record] of activeViews) if (record.lastSeen + 45000 < now) activeViews.delete(key);
    const stats = readStats();
    return sendJson(response, 200, { views: (stats[title] && stats[title].views) || 0, active: [...activeViews.values()].filter(item => item.title === title).length });
  }

  let relative = decodeURIComponent(url.pathname);
  if (relative === "/") relative = "/index.html";
  const filePath = path.normalize(path.join(root, relative));
  if (!filePath.startsWith(root)) {
    response.writeHead(403);
    return response.end("Forbidden");
  }
  fs.stat(filePath, (error, stats) => {
    if (error || !stats.isFile()) {
      response.writeHead(404);
      return response.end("Not found");
    }
    const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".mp4": "video/mp4", ".m3u8": "application/vnd.apple.mpegurl" };
    response.writeHead(200, { "Content-Type": types[path.extname(filePath)] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(response);
  });
});

server.listen(port, "127.0.0.1", () => {
  console.log(`NOBLE MOVIES server: http://127.0.0.1:${port}`);
});
