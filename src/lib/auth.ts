import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, SESSION_TTL_DAYS } from "@/lib/config";
import type { User } from "@prisma/client";

export async function hashPassword(rawPassword: string): Promise<string> {
  return bcrypt.hash(rawPassword, 12);
}

export async function verifyPassword(rawPassword: string, hash: string): Promise<boolean> {
  if (!hash) return false;
  // Normalize Python bcrypt $2b$ prefix if needed (bcryptjs supports $2a$ and $2b$)
  return bcrypt.compare(rawPassword, hash);
}

export function hashSessionToken(token: string): string {
  const secret = process.env.SESSION_SECRET || "cardhub-atelier-dev-secret";
  return crypto.createHmac("sha256", secret).update(token).digest("hex");
}

export async function createSession(userId: number, remember = true): Promise<{ token: string; expiresAt: Date }> {
  const token = crypto.randomBytes(32).toString("base64url");
  const sessionId = hashSessionToken(token);
  const ttlMs = (remember ? SESSION_TTL_DAYS : 1) * 24 * 60 * 60 * 1000;
  const expiresAt = new Date(Date.now() + ttlMs);

  await prisma.session.create({
    data: {
      id: sessionId,
      userId,
      expiresAt,
    },
  });

  return { token, expiresAt };
}

export async function setSessionCookie(token: string, expiresAt: Date): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "1",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    const sessionId = hashSessionToken(token);
    await prisma.session.deleteMany({ where: { id: sessionId } });
  }
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getSessionUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const sessionId = hashSessionToken(token);
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: { user: true },
  });

  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now()) {
    await prisma.session.deleteMany({ where: { id: sessionId } });
    return null;
  }

  return session.user;
}
