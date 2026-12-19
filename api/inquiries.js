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

    if (
      transporter &&
      process.env.CONTACT_EMAIL &&
      process.env.SMTP_USER
    ) {
      try {
        await transporter.sendMail({
          from: `Portfolio Inquiries <${process.env.SMTP_USER}>`,
          to: process.env.CONTACT_EMAIL,
          replyTo: email.trim(),
          subject: `New ${service.trim()} inquiry from ${name.trim()}`,
          text: [
            `Name: ${inquiry.name}`,
            `Email: ${inquiry.email}`,
            `Phone: ${inquiry.phone}`,
            `Service: ${inquiry.service}`,
            `Shoot date: ${inquiry.event_date}`,
            `Location: ${inquiry.location}`,
            `Budget: ${inquiry.budget}`,
            "",
            "Project details:",
            inquiry.details
          ].join("\n")
        });
      } catch (error) {
        console.error(
          "Email notification failed:",
          error.message
        );
      }
    }

    return res.status(201).json({
      success: true,
      inquiry: { id: inquiry.id, created_at: inquiry.created_at }
    });
  }

  return res.status(405).json({
    success: false,
    message: "Method not allowed"
  });
};