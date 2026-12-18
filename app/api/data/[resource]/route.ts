import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { ApiError,sameOrigin,fail } from "@/lib/http";
import { createHabit,updateHabit,archiveHabit,setCompletion } from "@/lib/habits";
import { waterPlant, customizeGarden } from "@/lib/garden";
import { saveJournal,deleteJournal } from "@/lib/journal";
import { focusAction } from "@/lib/focus";
import { updatePreferences,updateProfile,markNotificationsRead } from "@/lib/preferences";
import { localDate } from "@/lib/dates";
export async function POST(req:Request,{params}:{params:Promise<{resource:string}>}){
 try{
  sameOrigin(req);const user=await currentUser();if(!user)throw new ApiError("Sign in to continue.",401);
  const {resource}=await params;const body=await req.json();
  const zone=user.preferences?.timezone||"UTC";const today=localDate(zone);
  if(resource==="habits"){
   const action=z.enum(["create","update","archive","complete"]).parse(body.action);
   if(action==="create")return NextResponse.json(await createHabit(user.id,body.data,zone),{status:201});
   const id=z.string().min(1).max(100).parse(body.id);
   if(action==="update")return NextResponse.json(await updateHabit(user.id,id,body.data,zone));
   if(action==="archive"){await archiveHabit(user.id,id,zone);return NextResponse.json({ok:true});}
   const done=z.boolean().parse(body.done);
   return NextResponse.json(await setCompletion(user.id,id,done,today,zone));
  }
  if(resource==="garden"){
   if(body.action==="water")return NextResponse.json(await waterPlant(user.id,z.string().parse(body.id),today));
   if(body.action==="customize")return NextResponse.json(await customizeGarden(user.id,z.string().parse(body.theme),z.string().parse(body.decoration)));
  }
  if(resource==="journal"){
   if(body.action==="save"){const id=z.string().optional().parse(body.id);return NextResponse.json(await saveJournal(user.id,body.data,id));}
   if(body.action==="delete"){await deleteJournal(user.id,z.string().parse(body.id));return NextResponse.json({ok:true});}
  }
  if(resource==="focus"){return NextResponse.json(await focusAction(user.id,z.string().parse(body.action),z.string().optional().parse(body.mode),z.number().optional().parse(body.duration)));}
  if(resource==="settings")return NextResponse.json(await updatePreferences(user.id,body));
  if(resource==="profile")return NextResponse.json(await updateProfile(user.id,body));
  if(resource==="notifications"){await markNotificationsRead(user.id);return NextResponse.json({ok:true});}
  throw new ApiError("Unknown operation.",404);
 }catch(error){return fail(error);}
}
