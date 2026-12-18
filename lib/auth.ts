import { randomBytes, createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { db } from "./db";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
export const SESSION = "habitbloom_session";
export const SESSION_SECONDS = 30 * 24 * 60 * 60;
export const emailSchema = z.string().trim().email().max(254).transform(s=>s.toLowerCase());
export const passwordSchema = z.string().min(8,"Use at least 8 characters.").max(72).refine(s=>Buffer.byteLength(s)<=72,"Use at most 72 bytes.");
export const registerSchema = z.object({name:z.string().trim().min(2).max(60),email:emailSchema,password:passwordSchema,timezone:z.string().max(80).optional()});
export const loginSchema = z.object({email:emailSchema,password:z.string().min(1).max(72)});
export const hashToken = (token:string) => createHash("sha256").update(token).digest("hex");
const token = () => randomBytes(32).toString("hex");
export function validTimezone(zone:string|undefined) { try { new Intl.DateTimeFormat("en-US",{timeZone:zone}).format(); return zone || "UTC"; } catch {return "UTC";} }
export async function registerUser(input:unknown) {
 const data=registerSchema.parse(input);
 const passwordHash=await bcrypt.hash(data.password,12);
 return db.user.create({data:{name:data.name,email:data.email,passwordHash,garden:{create:{}},preferences:{create:{timezone:validTimezone(data.timezone)}}},select:{id:true,email:true,name:true}});
}
const DUMMY_HASH = "$2b$12$KSZ5sOS7BPffvyf4lJEPPuAm6sC7iVJtye8gT1Z8tCQr5uqKAVr0i";
export async function authenticate(input:unknown) {
 const data=loginSchema.parse(input);
 const user=await db.user.findUnique({where:{email:data.email},select:{id:true,passwordHash:true,name:true,email:true}});
 const ok=await bcrypt.compare(data.password,user?.passwordHash??DUMMY_HASH);
 if(!user||!ok) return null;
 return {id:user.id,name:user.name,email:user.email};
}
export async function issueSession(userId:string) {
 const raw=token(); await db.session.create({data:{tokenHash:hashToken(raw),userId,expiresAt:new Date(Date.now()+SESSION_SECONDS*1000)}});
 return raw;
}
export async function sessionUser(raw:string|undefined) {
 if(!raw||!/^([a-f0-9]{64})$/.test(raw))return null;
 const session=await db.session.findUnique({where:{tokenHash:hashToken(raw)},select:{expiresAt:true,user:{select:{id:true,name:true,email:true,preferences:true,garden:true}}}});
 return session && session.expiresAt > new Date() ? session.user:null;
}
export async function currentUser() { return sessionUser((await cookies()).get(SESSION)?.value); }
export async function requireUser() {const user=await currentUser();if(!user)redirect("/login");return user;}
export async function revokeSession(raw:string|undefined){ if(raw)await db.session.deleteMany({where:{tokenHash:hashToken(raw)}}); }
export const cookieOptions = { httpOnly:true,secure:process.env.NODE_ENV==="production" && process.env.APP_URL?.startsWith("https://"),sameSite:"lax" as const,path:"/",maxAge:SESSION_SECONDS };
export async function setSession(userId:string) { (await cookies()).set(SESSION,await issueSession(userId),cookieOptions); }
export async function logout() { "use server"; const jar=await cookies(); await revokeSession(jar.get(SESSION)?.value);jar.delete(SESSION);redirect("/login"); }
export async function rateLimit(scope:string,key:string,limit=6,minutes=15) {
 const id=hashToken(scope+":"+key), expiry=new Date(Date.now()+minutes*60_000);
 const row=await db.$queryRaw<{count:number}[]>`INSERT INTO "AuthAttempt" ("key","count","expiresAt") VALUES (${id},1,${expiry})
 ON CONFLICT ("key") DO UPDATE SET "count"=CASE WHEN "AuthAttempt"."expiresAt" < NOW() THEN 1 ELSE "AuthAttempt"."count"+1 END,
 "expiresAt"=CASE WHEN "AuthAttempt"."expiresAt" < NOW() THEN ${expiry} ELSE "AuthAttempt"."expiresAt" END RETURNING "count"`;
 return row[0].count<=limit;
}
export async function createReset(email:string) {
 const user=await db.user.findUnique({where:{email},select:{id:true,email:true}});
 if(!user)return null;
 const raw=token();
 await db.$transaction([db.passwordReset.deleteMany({where:{userId:user.id}}),db.passwordReset.create({data:{tokenHash:hashToken(raw),userId:user.id,expiresAt:new Date(Date.now()+30*60_000)}})]);
 return {raw,email:user.email};
}
export async function consumeReset(raw:string,password:string) {
 if(!/^[a-f0-9]{64}$/.test(raw))return false;
 const passwordHash=await bcrypt.hash(passwordSchema.parse(password),12);
 return db.$transaction(async tx=>{
  const reset=await tx.passwordReset.findUnique({where:{tokenHash:hashToken(raw)}});
  if(!reset||reset.expiresAt<new Date())return false;
  const consumed=await tx.passwordReset.deleteMany({where:{tokenHash:hashToken(raw),expiresAt:{gt:new Date()}}});
  if(consumed.count!==1)return false;
  await tx.user.update({where:{id:reset.userId},data:{passwordHash}});
  await tx.session.deleteMany({where:{userId:reset.userId}});
  await tx.passwordReset.deleteMany({where:{userId:reset.userId}});
  return true;
 });
}
