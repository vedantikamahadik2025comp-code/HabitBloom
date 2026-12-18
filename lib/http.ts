import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
export class ApiError extends Error {constructor(message:string,public status=400){super(message);}}
export function sameOrigin(req:Request) {
 const origin=req.headers.get("origin"), expected=process.env.APP_URL ? new URL(process.env.APP_URL).origin : new URL(req.url).origin;
 if(origin!==expected)throw new ApiError("Request origin is not allowed.",403);
}
export function fail(error:unknown) {
 if(error instanceof ApiError)return NextResponse.json({error:error.message},{status:error.status});
 if(error instanceof z.ZodError)return NextResponse.json({error:error.issues[0]?.message??"Invalid input."},{status:400});
 if(error instanceof Prisma.PrismaClientKnownRequestError && error.code==="P2002")return NextResponse.json({error:"That record already exists."},{status:409});
 console.error("Request failed",error instanceof Error?error.name:"Unknown");
 return NextResponse.json({error:"Something went wrong. Please try again."},{status:500});
}
