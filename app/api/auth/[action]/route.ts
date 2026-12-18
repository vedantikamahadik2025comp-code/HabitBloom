import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import nodemailer from "nodemailer";
import { z } from "zod";
import { registerUser, authenticate, setSession, SESSION, revokeSession, emailSchema, createReset, consumeReset, rateLimit } from "@/lib/auth";
import { ApiError, sameOrigin, fail } from "@/lib/http";
export async function POST(req:Request,{params}:{params:Promise<{action:string}>}) {
 try {
  sameOrigin(req);
  const {action}=await params; const input=await req.json();
  if(action==="logout"){const jar=await cookies();await revokeSession(jar.get(SESSION)?.value);jar.delete(SESSION);return NextResponse.json({ok:true});}
  if(action==="reset"){
   const parsed=z.object({token:z.string().length(64),password:z.string()}).parse(input);
   if(!await rateLimit("reset",parsed.token,8))throw new ApiError("Too many attempts. Try later.",429);
   if(!await consumeReset(parsed.token,parsed.password))throw new ApiError("This reset link is invalid or expired.");
   return NextResponse.json({ok:true});
  }
  const email=emailSchema.parse(input.email);
  if(!await rateLimit(action,email,action==="forgot"?4:8))throw new ApiError("Too many attempts. Try again in 15 minutes.",429);
  if(action==="register"){const user=await registerUser(input);await setSession(user.id);return NextResponse.json({ok:true},{status:201});}
  if(action==="login"){const user=await authenticate(input);if(!user)throw new ApiError("Incorrect email or password.",401);await setSession(user.id);return NextResponse.json({ok:true});}
  if(action==="forgot"){
   if(process.env.SMTP_HOST){
    const reset=await createReset(email);
    if(reset){
     const port=Number(process.env.SMTP_PORT||587);
     const transport=nodemailer.createTransport({host:process.env.SMTP_HOST,port,secure:port===465,auth:process.env.SMTP_USER?{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}:undefined});
     const url=new URL("/reset-password",process.env.APP_URL||req.url);url.searchParams.set("token",reset.raw);
     await transport.sendMail({from:process.env.SMTP_FROM||"HabitBloom <noreply@example.com>",to:reset.email,subject:"Reset your HabitBloom password",text:`Use this one-time link within 30 minutes: ${url.href}\nIgnore this message if you did not request a reset.`});
    }
   }
   return NextResponse.json({ok:true});
  }
  throw new ApiError("Unknown action.",404);
 }catch(error){return fail(error);}
}
