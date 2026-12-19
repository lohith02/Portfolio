const { setCorsHeaders, checkSameOrigin } = require("../_lib.js");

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

  res.setHeader("Set-Cookie", "portfolio_admin=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0; Secure");
  return res.status(200).json({ success: true });
};
