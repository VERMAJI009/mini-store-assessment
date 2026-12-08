import { Router } from "express";
import "express-session";
import { z } from "zod";
import { createUser, findUserByEmail } from "../storage/users.js";
import { hashPassword, verifyPassword } from "../utils/password.js";

// Adding custom property to the user's session
declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

const emailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email());

const signUpSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: emailSchema,
  password: z.string().min(8).max(128),
});

const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(8).max(128),
});

export const authRouter = Router();

authRouter.post("/signup", async (req, res) => {
  const result = signUpSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      message:
        "Enter a valid name,email, and a password of at least  8 characters.",
    });
  }

  const { name, email, password } = result.data;
  const passwordHash = await hashPassword(password);
  const user = createUser({ name, email, passwordHash });

  if (!user) {
    return res.status(409).json({
      message: "An account with this email already exists.",
    });
  }

  return res.status(201).json({ message: "Account created. You can sign in" });
});

authRouter.post("/signin", async (req, res, next) => {
  const result = signInSchema.safeParse(req.body);

  if (!result.success) {
    return res
      .status(400)
      .json({ message: "Enter a valid email and password." });
  }

  const { email, password } = result.data;
  const user = findUserByEmail(email);

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return res.status(401).json({ message: "Incorrect email or password." });
  }

  req.session.regenerate((error) => {
    if (error) return next(error);

    req.session.userId = user.id;
    res.json({ id: user.id, name: user.name, email: user.email });
  });
});

authRouter.post("/signout", (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);

    res.clearCookie("pebble.sid");
    res.sendStatus(204);
  });
});
