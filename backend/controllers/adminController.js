import { signAdminToken, verifyAdminPassword } from "../middleware/auth.js";

export const adminLogin = async (req, res) => {
  try {
    const username = String(req.body.username || "").trim();
    const password = String(req.body.password || "");

    const expectedUser = process.env.ADMIN_USERNAME || "admin";
    if (username !== expectedUser) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    const valid = await verifyAdminPassword(password);
    if (!valid) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    const token = signAdminToken(username);
    res.json({ token, username });
  } catch (err) {
    console.error("adminLogin error:", err);
    res.status(500).json({ error: err.message });
  }
};

export const getAdminMe = (req, res) => {
  res.json({ username: req.admin?.username || "admin" });
};
