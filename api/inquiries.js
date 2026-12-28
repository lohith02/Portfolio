const crypto = require("crypto");

const {
  setCorsHeaders,
  checkRateLimit,
  parseRequestBody,
  saveToSupabase,
  syncToGoogleSheets,
  getMailTransporter,
  pushMemoryInquiry,
  getAllInquiries,
  verifyAdminSession
} = require("./_lib.js");

module.exports = async function handler(req, res) {
  setCorsHeaders(res, req);

  // Handle CORS preflight request
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  // GET: Admin can retrieve inquiries
  // Otherwise return a health check
  if (req.method === "GET") {
    if (verifyAdminSession(req)) {
      try {
        const inquiries = await getAllInquiries();

        return res.status(200).json({
          success: true,
          inquiries
        });
      } catch (error) {
        console.error("Error fetching inquiries:", error.message);

        return res.status(500).json({
          success: false,
          message: "Unable to load inquiries"
        });
      }
    }

    return res.status(200).json({
      success: true,
      status: "Inquiries service is active"
    });
  }

  // POST: Client submits new inquiry
  if (req.method === "POST") {
    if (!checkRateLimit(req, "api_inquiries", 10, 60 * 60 * 1000)) {
      return res.status(429).json({
        success: false,
        message: "Too many inquiries sent. Please try again later."
      });
    }
    const body = parseRequestBody(req);

    const {
      name,
      email,
      phone,
      service,
      date,
      location,
      budget,
      details
    } = body;

    const fields = [name, email, service, details];

    const validEmail =
      typeof email === "string" &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

    const safePhone = typeof phone === "string" ? phone.trim() : "";
    const safeLocation = typeof location === "string" ? location.trim() : "";
    const safeDate = typeof date === "string" ? date.trim() : "";
    const safeBudget = typeof budget === "string" ? budget.trim() : "";

    if (
      fields.some(
        (field) => typeof field !== "string" || !field.trim()
      ) ||
      !validEmail ||
      name.length > 120 ||
      email.length > 254 ||
      safePhone.length > 30 ||
      service.length > 80 ||
      safeDate.length > 40 ||
      safeLocation.length > 160 ||
      safeBudget.length > 60 ||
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
      phone: safePhone || "Not specified",
      service: service.trim(),
      event_date: safeDate || "Not specified",
      location: safeLocation || "Not specified",
      budget: safeBudget || "Not specified",
      details: details.trim(),
      created_at: new Date().toISOString()
    };

    // Bounded fallback storage
    pushMemoryInquiry(inquiry);

    // Save to Supabase and Google Sheets
    await Promise.allSettled([
      saveToSupabase(inquiry),
      syncToGoogleSheets(inquiry)
    ]);

    // Send email notification
    const transporter = getMailTransporter();
    let emailSent = false;

    if (
      transporter &&
      process.env.CONTACT_EMAIL &&
      process.env.SMTP_USER
    ) {
      const escapeHtml = (str) => String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
      try {
        await transporter.sendMail({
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
        await transporter.sendMail({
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
      } catch (error) {
        console.error(
          "Email notification failed:",
          error.message
        );
      }
    }

    return res.status(201).json({
      success: true,
      emailSent,
      inquiry: { id: inquiry.id, created_at: inquiry.created_at }
    });
  }

  return res.status(405).json({
    success: false,
    message: "Method not allowed"
  });
};