const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const { rateLimit } = require("express-rate-limit");
const nodemailer = require("nodemailer");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 4173;
const frontendDir = path.resolve(__dirname, "../../frontend");
const dataDir = path.resolve(__dirname, "../data");
const inquiriesFile = path.join(dataDir, "inquiries.json");
const securityLogFile = path.join(dataDir, "security.log");

function logSecurityEvent(eventType, req, details = {}) {
  const forwarded = req?.headers?.["x-forwarded-for"];
  const ip = (typeof forwarded === "string" ? forwarded.split(",")[0].trim() : "")
    || req?.ip
    || req?.socket?.remoteAddress
    || "unknown";
  const entry = {
    timestamp: new Date().toISOString(),
    event: eventType,
    ip,
    method: req?.method || "",
    path: req?.originalUrl || req?.url || "",
    origin: req?.headers?.origin || "",
    ...details
  };
  console.warn("[SECURITY]", JSON.stringify(entry));
  fs.promises.mkdir(dataDir, { recursive: true })
    .then(() => fs.promises.appendFile(securityLogFile, `${JSON.stringify(entry)}\n`, "utf8"))
    .catch(() => {});
}

if (process.env.TRUST_PROXY === "true" || process.env.VERCEL === "1" || process.env.RENDER === "true") {
  app.set("trust proxy", 1);
}
const allowedOrigins = (process.env.FRONTEND_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const mailTransporter = process.env.SMTP_HOST
  ? nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD
    },
    ...(process.env.NODE_ENV !== "production" ? { tls: { rejectUnauthorized: false } } : {})
  })
  : null;

const {
  saveToSupabase,
  fetchFromSupabase,
  hasSupabase,
  generateAdminToken,
  verifyAdminSession
} = require("../../api/_lib.js");

const adminUsername = process.env.ADMIN_USERNAME || "";
const adminPassword = process.env.ADMIN_PASSWORD || "";
const sessionSecret = process.env.ADMIN_SESSION_SECRET || "";

async function readLocalInquiries() {
  try {
    return JSON.parse(await fs.promises.readFile(inquiriesFile, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

async function writeLocalInquiries(inquiries) {
  await fs.promises.mkdir(dataDir, { recursive: true });
  await fs.promises.writeFile(inquiriesFile, `${JSON.stringify(inquiries, null, 2)}\n`, "utf8");
}

async function syncToGoogleSheets(inquiry) {
  const sheetsUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!sheetsUrl) return;

  try {
    await fetch(sheetsUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "addInquiry",
        data: inquiry
      })
    });
  } catch (err) {
    console.error("Google Sheets sync error:", err.message);
  }
}

async function fetchFromGoogleSheets() {
  const sheetsUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!sheetsUrl) return null;

  try {
    const res = await fetch(`${sheetsUrl}?action=getInquiries`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) return data;
      if (data && Array.isArray(data.inquiries)) return data.inquiries;
    }
  } catch (err) {
    console.error("Google Sheets fetch error:", err.message);
  }
  return null;
}

function safeEqual(left, right) {
  const leftBuffer = Buffer.from(left || "");
  const rightBuffer = Buffer.from(right || "");
  return leftBuffer.length === rightBuffer.length && crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

function requireAdmin(req, res, next) {
  if (!verifyAdminSession(req)) {
    return res.status(401).json({ success: false, message: "Admin authentication required" });
  }
  next();
}

function isAllowedOrigin(origin) {
  if (!origin) return true;
  if (allowedOrigins.includes(origin)) return true;
  if (process.env.NODE_ENV !== "production") {
    return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
  }
  return false;
}

function requireSameOrigin(req, res, next) {
  const origin = req.headers.origin;
  const referer = req.headers.referer;
  if (origin) {
    if (!isAllowedOrigin(origin)) {
      logSecurityEvent("csrf_blocked_origin", req);
      return res.status(403).json({ success: false, message: "Forbidden origin" });
    }
    return next();
  }
  if (referer) {
    try {
      const refOrigin = new URL(referer).origin;
      if (!isAllowedOrigin(refOrigin)) {
        logSecurityEvent("csrf_blocked_referer", req);
        return res.status(403).json({ success: false, message: "Forbidden referer" });
      }
    } catch {
      logSecurityEvent("csrf_invalid_referer", req);
      return res.status(403).json({ success: false, message: "Invalid referer" });
    }
  }
  return next();
}

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logSecurityEvent("rate_limit_api", req);
    res.status(429).json({ success: false, message: "Too many requests. Please try again later." });
  }
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logSecurityEvent("rate_limit_login", req);
    res.status(429).json({ success: false, message: "Too many login attempts. Please wait 15 minutes." });
  }
});

const inquiryLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logSecurityEvent("rate_limit_inquiry", req);
    res.status(429).json({ success: false, message: "Too many inquiries sent. Please try again later." });
  }
});

app.disable("x-powered-by");
app.use(helmet({
  frameguard: { action: "deny" },
  referrerPolicy: { policy: "strict-origin-when-cross-origin" },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
      imgSrc: ["'self'", "data:", "blob:"],
      mediaSrc: ["'self'", "data:", "blob:"],
      frameSrc: ["'self'", "https://drive.google.com"],
      connectSrc: ["'self'", ...(process.env.NODE_ENV !== "production" ? ["http://localhost:*", "http://127.0.0.1:*"] : [])],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"]
    }
  }
}));
app.use(cors({
  origin(origin, callback) {
    if (isAllowedOrigin(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Origin not allowed by CORS"));
  },
  credentials: true
}));
app.use("/api/", apiLimiter);
app.use(express.json({ limit: "10kb" }));
app.use(express.static(frontendDir));
app.use("/vendor/three", express.static(path.resolve(__dirname, "../../node_modules/three/build")));

app.post("/api/admin/login", requireSameOrigin, loginLimiter, (req, res) => {
  if (!adminUsername || !adminPassword || !sessionSecret) {
    return res.status(503).json({ success: false, message: "Admin authentication is not configured" });
  }
  const { username, password } = req.body || {};
  if (!safeEqual(username, adminUsername) || !safeEqual(password, adminPassword)) {
    logSecurityEvent("admin_login_failed", req, { username: String(username || "").slice(0, 60) });
    return res.status(401).json({ success: false, message: "Invalid admin credentials" });
  }

  const token = generateAdminToken(sessionSecret);
  const isHttps = Boolean(req.secure || req.headers?.["x-forwarded-proto"] === "https" || process.env.NODE_ENV === "production");
  res.setHeader(
    "Set-Cookie",
    `portfolio_admin=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=28800${isHttps ? "; Secure" : ""}`
  );
  res.json({ success: true });
});

app.post("/api/admin/logout", requireSameOrigin, (req, res) => {
  res.setHeader("Set-Cookie", "portfolio_admin=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0");
  res.json({ success: true });
});

app.get("/api/admin/inquiries", requireAdmin, async (req, res) => {
  try {
    let inquiries = null;
    if (hasSupabase()) {
      inquiries = await fetchFromSupabase();
    }
    if (!inquiries) {
      const sheetsData = await fetchFromGoogleSheets();
      inquiries = sheetsData || await readLocalInquiries();
    }
    res.json({
      success: true,
      inquiries: (inquiries || []).sort((left, right) => new Date(right.created_at || 0) - new Date(left.created_at || 0))
    });
  } catch (error) {
    console.error("Unable to read inquiries:", error.message);
    res.status(500).json({ success: false, message: "Unable to load inquiries" });
  }
});

app.post("/api/inquiries", inquiryLimiter, async (req, res) => {
  const { name, email, phone, service, date, location, budget, details } = req.body || {};

  const fields = [name, email, service, details];
  const validEmail = typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  if (
    fields.some((field) => typeof field !== "string" || !field.trim()) ||
    !validEmail ||
    name.length > 120 ||
    email.length > 254 ||
    (phone && String(phone).length > 30) ||
    service.length > 80 ||
    (location && String(location).length > 160) ||
    details.length > 5000
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide valid inquiry details"
    });
  }

  try {
    const inquiries = await readLocalInquiries();
    const inquiry = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: email.trim(),
      phone: phone?.trim() || "Not specified",
      service: service.trim(),
      event_date: date || "Not specified",
      location: location?.trim() || "Not specified",
      budget: budget?.trim() || "Not specified",
      details: details.trim(),
      created_at: new Date().toISOString()
    };

    inquiries.push(inquiry);
    await writeLocalInquiries(inquiries);
    await Promise.allSettled([
      saveToSupabase(inquiry),
      syncToGoogleSheets(inquiry)
    ]);

    let emailSent = false;
    if (mailTransporter && process.env.CONTACT_EMAIL && process.env.SMTP_USER) {
      const escapeHtml = (str) => String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
      try {
        await mailTransporter.sendMail({
          from: `CLKZZZ Portfolio Inquiries <${process.env.SMTP_USER}>`,
          to: process.env.CONTACT_EMAIL,
          replyTo: inquiry.email,
          subject: `New Shoot Inquiry: ${inquiry.service} — ${inquiry.name}`,
          text: [
            `Name: ${inquiry.name}`,
            `Email: ${inquiry.email}`,
            `Phone: ${inquiry.phone}`,
            `Service: ${inquiry.service}`,
            `City / Venue: ${inquiry.location}`,
            `Shoot Date: ${inquiry.event_date}`,
            "",
            "Requirements:",
            inquiry.details
          ].join("\n"),
          html: `
            <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;background:#0b0b0d;color:#f7f5f0;border-radius:12px;overflow:hidden;border:1px solid #27272a;">
              <div style="padding:24px 28px;border-bottom:1px solid #27272a;">
                <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#d7a665;margin-bottom:6px;">CLKZZZ PORTFOLIO &bull; NEW SHOOT INQUIRY</div>
                <h2 style="margin:0;font-size:20px;font-weight:600;color:#ffffff;">${escapeHtml(inquiry.service)}</h2>
              </div>
              <div style="padding:24px 28px;">
                <table style="width:100%;border-collapse:collapse;font-size:14px;">
                  <tr><td style="padding:8px 0;color:#a1a1aa;width:130px;">Full Name</td><td style="padding:8px 0;color:#ffffff;font-weight:500;">${escapeHtml(inquiry.name)}</td></tr>
                  <tr><td style="padding:8px 0;color:#a1a1aa;">Email</td><td style="padding:8px 0;"><a href="mailto:${escapeHtml(inquiry.email)}" style="color:#d7a665;text-decoration:none;">${escapeHtml(inquiry.email)}</a></td></tr>
                  <tr><td style="padding:8px 0;color:#a1a1aa;">Phone</td><td style="padding:8px 0;color:#ffffff;">${escapeHtml(inquiry.phone)}</td></tr>
                  <tr><td style="padding:8px 0;color:#a1a1aa;">City / Venue</td><td style="padding:8px 0;color:#ffffff;">${escapeHtml(inquiry.location)}</td></tr>
                </table>
                <div style="margin-top:20px;padding:16px;background:#151518;border-radius:8px;border:1px solid #27272a;">
                  <div style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#a1a1aa;margin-bottom:8px;">Requirements</div>
                  <div style="font-size:14px;line-height:1.6;color:#f7f5f0;white-space:pre-wrap;">${escapeHtml(inquiry.details)}</div>
                </div>
              </div>
            </div>
          `
        });
        emailSent = true;

        // Send a short confirmation auto-reply to the client (non-fatal)
        mailTransporter.sendMail({
          from: `CLKZZZ — Lohith M <${process.env.SMTP_USER}>`,
          to: inquiry.email,
          replyTo: process.env.CONTACT_EMAIL,
          subject: `We received your inquiry — CLKZZZ`,
          text: [
            `Hi ${inquiry.name},`,
            "",
            `Thank you for reaching out about ${inquiry.service}. I've received your requirements and will get back to you soon.`,
            "",
            `For a faster chat, you can also reach me directly on WhatsApp: https://wa.me/916360248510?text=Hi%20Lohith%2C%20I%20would%20like%20to%20enquire%20about%20a%20shoot.`,
            "",
            `Best,`,
            `Lohith M | CLKZZZ`
          ].join("\n"),
          html: `
            <div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;background:#0b0b0d;color:#f7f5f0;border-radius:12px;overflow:hidden;border:1px solid #27272a;padding:28px;">
              <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#d7a665;margin-bottom:10px;">CLKZZZ &bull; INQUIRY RECEIVED</div>
              <h2 style="margin:0 0 12px;font-size:20px;font-weight:600;color:#ffffff;">Thanks for reaching out, ${escapeHtml(inquiry.name)}.</h2>
              <p style="margin:0 0 16px;font-size:14px;line-height:1.65;color:#d4d4d8;">
                I’ve received your inquiry for <strong style="color:#ffffff;">${escapeHtml(inquiry.service)}</strong> and will get back to you shortly with availability and details.
              </p>
              <a href="https://wa.me/916360248510?text=Hi%20Lohith%2C%20I%20would%20like%20to%20enquire%20about%20a%20shoot." style="display:inline-block;padding:10px 18px;border-radius:999px;background:#25D366;color:#0b0b0d;font-size:12px;font-weight:600;letter-spacing:0.06em;text-decoration:none;text-transform:uppercase;">Chat on WhatsApp</a>
              <p style="margin:22px 0 0;font-size:12px;color:#71717a;">Lohith M &bull; CLKZZZ</p>
            </div>
          `
        }).catch((replyErr) => console.error("Client auto-reply error:", replyErr.message));
      } catch (emailError) {
        console.error("Email notification error:", emailError.message);
      }
    }

    res.status(201).json({ success: true, emailSent, inquiry: { id: inquiry.id, created_at: inquiry.created_at } });
  } catch (error) {
    console.error("Unable to process inquiry:", error.message);
    res.status(500).json({ success: false, message: "Unable to process inquiry right now" });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Backend running at http://localhost:${PORT}`);
});