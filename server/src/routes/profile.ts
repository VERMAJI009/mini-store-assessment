import { Router } from "express";
import { findUserById } from "../storage/users.js";

export const profileRouter = Router();

profileRouter.get("/", (req, res) => {
  res.set("Cache-Control", "no-store");

  const userId = req.session.userId;

  if (!userId) {
    res.status(401).json({ message: "Please sign in to view your profile." });
    return;
  }

  const user = findUserById(userId);

  if (!user) {
    res
      .status(401)
      .json({ message: "Your account session is no longer valid." });
    return;
  }

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
  });
});
