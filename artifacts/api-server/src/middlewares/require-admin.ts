import type { Request, Response, NextFunction } from "express";

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!(req as any).session?.isAdmin) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  next();
}
