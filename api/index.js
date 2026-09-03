const crypto = require("crypto");
const nodemailer = require("nodemailer");

// Simple session store
const adminSessions = new Map();

function safeEqual(left, right) {
  const leftBuffer = Buffer.from(left || "");
  const rightBuffer = Buffer.from(right || "");
  return leftBuffer.length === rightBuffer.length && crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

function getMailTransporter() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD
    }
  });
}

function parseCookies(cookieHeader) {
  const list = {};
  if (!cookieHeader) return list;
  cookieHeader.split(";").forEach((cookie) => {
    let [name, ...rest] = cookie.split("=");
    name = name?.trim();
    if (!name) return;
    const value = rest.join("=").trim();
    list[name] = decodeURIComponent(value);
  });
  return list;
}

function verifyAdminSession(req) {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies.portfolio_admin;
  if (!token) return false;
  const createdAt = adminSessions.get(token);
  if (!createdAt || Date.now() - createdAt > 8 * 60 * 60 * 1000) {
    if (token) adminSessions.delete(token);
    return false;
  }
  return true;
}

// In-memory inquiries storage (fallbacks) & Google Apps Script sync
let memoryInquiries = [];

async function syncToGoogleSheets(inquiry) {
  const sheetsUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!sheetsUrl) {
    console.warn("GOOGLE_SHEETS_WEBHOOK_URL not configured. Inquiry kept in memory/email.");
    return;
  }

  try {
    const response = await fetch(sheetsUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "addInquiry",
        data: inquiry
      })
    });
    if (!response.ok) {
      console.error("Google Sheets sync failed with status:", response.status);
    }
  } catch (error) {
    console.error("Error syncing to Google Sheets:", error.message);
  }
}

async function fetchFromGoogleSheets() {
  const sheetsUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!sheetsUrl) return memoryInquiries;

  try {
    const response = await fetch(`${sheetsUrl}?action=getInquiries`, {
      method: "GET"
    });
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data)) {
        return data;
      }
      if (data && Array.isArray(data.inquiries)) {
        return data.inquiries;
      }
    }
  } catch (error) {
    console.error("Error fetching from Google Sheets:", error.message);
  }
  return memoryInquiries;
}

module.exports = async function handler(req, res) {
  // CORS Headers
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,PATCH,DELETE,POST,PUT");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version"
  );

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const url = req.url || "/";

  // Route 1: Admin Login
  if (url.includes("/api/admin/login") && req.method === "POST") {
    const adminUsername = process.env.ADMIN_USERNAME || "admin";
    const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
    const sessionSecret = process.env.ADMIN_SESSION_SECRET || "default_secret_key";

    const { username, password } = req.body || {};
    if (!safeEqual(username, adminUsername) || !safeEqual(password, adminPassword)) {
      return res.status(401).json({ success: false, message: "Invalid admin credentials" });
    }

    const nonce = crypto.randomBytes(32).toString("hex");
    const token = `${nonce}.${crypto.createHmac("sha256", sessionSecret).update(nonce).digest("hex")}`;
    adminSessions.set(token, Date.now());

    res.setHeader(
      "Set-Cookie",
      `portfolio_admin=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=28800; Secure`
    );
    return res.status(200).json({ success: true });
  }

  // Route 2: Admin Logout
  if (url.includes("/api/admin/logout") && req.method === "POST") {
    const cookies = parseCookies(req.headers.cookie);
    if (cookies.portfolio_admin) {
      adminSessions.delete(cookies.portfolio_admin);
    }
    res.setHeader("Set-Cookie", "portfolio_admin=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0; Secure");
    return res.status(200).json({ success: true });
  }

  // Route 3: Admin Inquiries List
  if (url.includes("/api/admin/inquiries") && req.method === "GET") {
    if (!verifyAdminSession(req)) {
      return res.status(401).json({ success: false, message: "Admin authentication required" });
    }

    try {
      const inquiries = await fetchFromGoogleSheets();
      return res.status(200).json({
        success: true,
        inquiries: inquiries.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Unable to load inquiries" });
    }
  }

  // Route 4: Client Submit Inquiry
  if (url.includes("/api/inquiries") && req.method === "POST") {
    const { name, email, service, date, location, budget, details } = req.body || {};

    const fields = [name, email, service, details];
    const validEmail = typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (
      fields.some((field) => typeof field !== "string" || !field.trim()) ||
      !validEmail ||
      name.length > 120 ||
      email.length > 254 ||
      service.length > 80 ||
      details.length > 5000
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid inquiry details"
      });
    }

    const inquiry = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: email.trim(),
      service: service.trim(),
      event_date: date || "Not specified",
      location: location?.trim() || "Not specified",
      budget: budget?.trim() || "Not specified",
      details: details.trim(),
      created_at: new Date().toISOString()
    };

    memoryInquiries.push(inquiry);

    // Sync to Google Sheets
    await syncToGoogleSheets(inquiry);

    // Email notification
    const transporter = getMailTransporter();
    if (transporter && process.env.CONTACT_EMAIL && process.env.SMTP_USER) {
      try {
        await transporter.sendMail({
          from: `Portfolio Inquiries <${process.env.SMTP_USER}>`,
          to: process.env.CONTACT_EMAIL,
          replyTo: email.trim(),
          subject: `New ${service} inquiry from ${name.trim()}`,
          text: [
            `Name: ${name.trim()}`,
            `Email: ${email.trim()}`,
            `Service: ${service}`,
            `Shoot date: ${date || "Not specified"}`,
            `Location: ${location || "Not specified"}`,
            `Budget: ${budget || "Not specified"}`,
            "",
            "Project details:",
            details.trim()
          ].join("\n")
        });
      } catch (err) {
        console.error("Email notification failed:", err.message);
      }
    }

    return res.status(201).json({ success: true, inquiry });
  }

  return res.status(404).json({ success: false, message: "Route not found" });
};
