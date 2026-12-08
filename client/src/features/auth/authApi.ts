import type { User } from "./authType";

export async function fetchProfile(signal?: AbortSignal): Promise<User | null> {
  const response = await fetch("/api/profile", { signal });

  if (response.status === 401) return null;

  if (!response.ok) {
    throw new Error("Could not load profile.");
  }

  return (await response.json()) as User;
}

export async function loginUser(
  email: string,
  password: string,
): Promise<User> {
  const response = await fetch("/api/auth/signin", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  if (response.status === 401) {
    throw new Error("Incorrect email or password.");
  }

  if (response.status === 400) {
    throw new Error("Enter a valid email and password.");
  }

  if (!response.ok) {
    throw new Error("Could not sign in. Please try again.");
  }

  return (await response.json()) as User;
}

export async function logoutUser(): Promise<void> {
  const response = await fetch("/api/auth/signout", {
    method: "POST",
  });

  if (!response.ok) {
    throw new Error("Could not sign out. Please try again.");
  }
}
