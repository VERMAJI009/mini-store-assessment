import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import session from "express-session";
import createFileStore from "session-file-store";

const isProduction = process.env.NODE_ENV === "production";
const configuredSecret = process.env.SESSION_SECRET;

if (isProduction && !configuredSecret) {
  throw new Error("Set SESSION_SECRET before starting the production server.");
}

const dataDirectory = process.env.DATA_DIR
  ? resolve(process.env.DATA_DIR)
  : fileURLToPath(new URL("../../data/runtime/", import.meta.url));

const sessionsDirectory = join(dataDirectory, "sessions");
mkdirSync(sessionsDirectory, { recursive: true });

const FileStore = createFileStore(session);
const sessionLifetime = 24 * 60 * 60; // seconds

export const sessionMiddleware = session({
  name: "pebble.sid",
  secret: configuredSecret || randomBytes(32).toString("hex"),
  store: new FileStore({
    path: sessionsDirectory,
    ttl: sessionLifetime,
  }),
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: isProduction,
    maxAge: sessionLifetime * 1000,
  },
});
