// Server-only story answers and archive session helpers. Never import from client code.
export const CASE_CODE = "7302";
export const DOOR_ANSWERS = [4, 7, 11, 9, 1, 12, 3, 6, 10, 13, 2, 5, 8];
export const QUIZ_ANSWERS = ["B", "C", "C"];
export const SESSION_COOKIE = "rose_archive";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12;

const enc = new TextEncoder();

async function hmac(data: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export function checkPassword(input: string): boolean {
  const pw = process.env["ARCHIVE_PASSWORD"];
  if (!pw) throw new Error("Archive password not configured");
  return safeEqual(input, pw);
}

export async function createSessionToken(): Promise<string> {
  const secret = process.env["ARCHIVE_SESSION_SECRET"];
  if (!secret) throw new Error("Session secret not configured");
  const exp = String(Date.now() + SESSION_TTL_MS);
  return `${exp}.${await hmac(exp, secret)}`;
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  const secret = process.env["ARCHIVE_SESSION_SECRET"];
  if (!token || !secret) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(sig, await hmac(exp, secret));
}
