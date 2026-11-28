import { cookies } from "next/headers";
import { createHash, randomBytes } from "crypto";
import { SignJWT, jwtVerify } from "jose";
import pool from "@/lib/db";
import type { RowDataPacket } from "mysql2";
const COOKIE = "bluehr_session";
const secret = new TextEncoder().encode(process.env.SESSION_SECRET || "development-only-change-this-secret");
export type User = {id:number; email:string; role:"admin"|"hr"|"manager"|"employee"};
export async function createSession(user: User) {
 const token = randomBytes(32).toString("hex");
 const digest = createHash("sha256").update(token).digest("hex");
 await pool.execute("INSERT INTO sessions(user_id,token_hash,expires_at) VALUES(?,?,DATE_ADD(UTC_TIMESTAMP(), INTERVAL 7 DAY))",[user.id,digest]);
 const signed = await new SignJWT({sub:String(user.id), role:user.role, email:user.email, token})
  .setProtectedHeader({alg:"HS256"}).setIssuedAt().setExpirationTime("7d").sign(secret);
 const jar = await cookies();
 jar.set(COOKIE,signed,{httpOnly:true,sameSite:"lax",secure:process.env.COOKIE_SECURE==="true",path:"/",maxAge:604800});
}
export async function getUser(): Promise<User|null> {
 try {
  const jar=await cookies(); const value=jar.get(COOKIE)?.value; if(!value) return null;
  const {payload}=await jwtVerify(value,secret);
  const token=String(payload.token||""); const digest=createHash("sha256").update(token).digest("hex");
  const [rows]=await pool.execute<RowDataPacket[]>(
   "SELECT u.id,u.email,u.role FROM users u JOIN sessions s ON s.user_id=u.id WHERE u.id=? AND s.token_hash=? AND s.expires_at>UTC_TIMESTAMP() AND u.is_active=1 AND u.approval_status='approved'",
   [Number(payload.sub),digest]);
  return rows[0] as User || null;
 } catch { return null; }
}
export async function requireRoles(...roles: User["role"][]) {
 const user=await getUser();
 if(!user) throw new Error("UNAUTHENTICATED");
 if(!roles.includes(user.role)) throw new Error("FORBIDDEN");
 return user;
}
export async function destroySession() {
 const jar=await cookies(); const value=jar.get(COOKIE)?.value;
 if(value) { try { const {payload}=await jwtVerify(value,secret); const digest=createHash("sha256").update(String(payload.token||"")).digest("hex"); await pool.execute("DELETE FROM sessions WHERE token_hash=?",[digest]); } catch {} }
 jar.delete(COOKIE);
}
