import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const getJwtSecret = () =>
  process.env.JWT_SECRET || process.env.ADMIN_KEY || "dev-jwt-secret";

export async function verifyAdminPassword(plainPassword) {
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (!hash || !plainPassword) return false;
  return bcrypt.compare(String(plainPassword), hash);
}

export function signAdminToken(username) {
  return jwt.sign({ role: "admin", username }, getJwtSecret(), {
    expiresIn: "12h",
  });
}

/**
 * Verifies Admin JWT (Authorization: Bearer <token>) or fallback x-admin-key.
 */
export function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || "";
  if (authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    try {
      const decoded = jwt.verify(token, getJwtSecret());
      if (decoded?.role === "admin") {
        req.admin = decoded;
        return next();
      }
    } catch {
      return res.status(401).json({ error: "Invalid or expired admin session" });
    }
  }

  const configuredKey = process.env.ADMIN_KEY;
  if (configuredKey && req.headers["x-admin-key"] === configuredKey) {
    req.admin = { role: "admin", username: process.env.ADMIN_USERNAME || "admin" };
    return next();
  }

  return res.status(401).json({ error: "Admin login required" });
}
