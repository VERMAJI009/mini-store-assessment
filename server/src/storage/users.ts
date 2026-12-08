import { randomUUID } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  write,
  writeFileSync,
} from "node:fs";

import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

type NewUser = {
  name: string;
  email: string;
  passwordHash: string;
};

type StoredUser = NewUser & {
  id: string;
};

const dataDirectory = process.env.DATA_DIR
  ? resolve(process.env.DATA_DIR)
  : fileURLToPath(new URL("../../data/runtime", import.meta.url));

const usersFile = join(dataDirectory, "users.json");

function readUsers(): StoredUser[] {
  if (!existsSync(usersFile)) return [];

  return JSON.parse(readFileSync(usersFile, "utf-8")) as StoredUser[];
}

function emailResolve(email: string) {
  return email.trim().toLowerCase();
}

export function findUserByEmail(email: string) {
  return readUsers().find((user) => user.email === emailResolve(email));
}

export function findUserById(id: string) {
  return readUsers().find((user) => user.id === id);
}

export function createUser(input: NewUser): StoredUser | null {
  const users = readUsers();
  const email = emailResolve(input.email);

  if (users.some((user) => user.email === email)) {
    return null;
  }

  const user: StoredUser = {
    id: randomUUID(),
    name: input.name.trim(),
    email,
    passwordHash: input.passwordHash,
  };

  mkdirSync(dataDirectory, { recursive: true });

  const tempFile = join(dataDirectory, "users.tmp");
  writeFileSync(tempFile, JSON.stringify([...users, user]), "utf8");
  renameSync(tempFile, usersFile);

  return user;
}
