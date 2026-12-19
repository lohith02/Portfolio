const {
  setCorsHeaders,
  checkSameOrigin,
  checkRateLimit,
  parseRequestBody,
  safeEqual,
  generateAdminToken
} = require("../_lib.js");

module.exports = async function handler(req, res) {
  setCorsHeaders(res, req);
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }

  if (!checkSameOrigin(req)) {
    return res.status(403).json({ success: false, message: "Forbidden origin" });
  }

  if (!checkRateLimit(req, "api_admin_login", 8, 15 * 60 * 1000)) {
    return res.status(429).json({ success: false, message: "Too many login attempts. Please wait 15 minutes." });
  }

  const adminUsername = process.env.ADMIN_USERNAME || "";
  const adminPassword = process.env.ADMIN_PASSWORD || "";
  const sessionSecret = process.env.ADMIN_SESSION_SECRET || "";
  if (!adminUsername || !adminPassword || !sessionSecret) {
    return res.status(503).json({ success: false, message: "Admin authentication is not configured" });
  }

  const body = parseRequestBody(req);
  const { username, password } = body;

  if (!safeEqual(username, adminUsername) || !safeEqual(password, adminPassword)) {
    return res.status(401).json({ success: false, message: "Invalid admin credentials" });
  }

  const token = generateAdminToken(sessionSecret);
  const isHttps = Boolean(req.secure || req.headers?.["x-forwarded-proto"] === "https");

  res.setHeader(
    "Set-Cookie",
    `portfolio_admin=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=28800${isHttps ? "; Secure" : ""}`
  );
  return res.status(200).json({ success: true });
};
