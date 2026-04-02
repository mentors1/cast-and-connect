import { Router, type IRouter } from "express";

const router: IRouter = Router();

router.post("/admin/login", (req, res): void => {
  const { password } = req.body;
  const adminPassword = process.env["ADMIN_PASSWORD"];

  if (!adminPassword) {
    res.status(500).json({ error: "Admin password not configured" });
    return;
  }

  if (password !== adminPassword) {
    res.status(401).json({ error: "Invalid password" });
    return;
  }

  (req as any).session.isAdmin = true;
  res.json({ success: true });
});

router.post("/admin/logout", (req, res): void => {
  (req as any).session.destroy(() => {
    res.clearCookie("connect.sid");
    res.json({ success: true });
  });
});

router.get("/admin/status", (req, res): void => {
  res.json({ isAdmin: !!(req as any).session?.isAdmin });
});

export default router;
