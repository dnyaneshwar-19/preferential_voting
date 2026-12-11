/**
 * Optional admin guard: enforces x-admin-key header when ADMIN_KEY is configured in .env.
 */
export function requireAdmin(req, res, next) {
  const configuredKey = process.env.ADMIN_KEY;
  if (!configuredKey) {
    return next();
  }

  const providedKey = req.headers["x-admin-key"];
  if (providedKey !== configuredKey) {
    return res.status(403).json({ error: "Admin authorization required" });
  }

  return next();
}
