import {db} from "./db";
import {lockUser} from "./ledger";
import type {Prisma} from "@prisma/client";
import {ApiError} from "./http";
export const modes=["focus","short","long"] as const;
export async function finishDue(tx:Prisma.TransactionClient,userId:string,now=new Date()){
 await tx.focusSession.updateMany({where:{userId,status:"running",deadline:{lte:now}},data:{status:"completed",completedAt:now,remaining:0,deadline:null}});
}
export async function focusData(userId:string){
 await finishDue(db,userId);
 const [active,history]=await Promise.all([db.focusSession.findFirst({where:{userId,status:{in:["paused","running"]}},orderBy:{startedAt:"desc"}}),db.focusSession.findMany({where:{userId,status:"completed"},orderBy:{completedAt:"desc"},take:30})]);
 const serialize=(f:typeof history[number])=>({...f,startedAt:f.startedAt.toISOString(),deadline:f.deadline?.toISOString()||null,completedAt:f.completedAt?.toISOString()||null,updatedAt:f.updatedAt.toISOString()});
 return {active:active?serialize(active):null,history:history.map(serialize)};
}
export async function focusAction(userId:string,action:string,mode?:string,duration?:number){
 return db.$transaction(async tx=>{
 await lockUser(tx,userId);await finishDue(tx,userId);
 const current=await tx.focusSession.findFirst({where:{userId,status:{in:["running","paused"]}},orderBy:{startedAt:"desc"}});
 if(action==="start"){
  if(current)throw new ApiError("Reset your current session first.");
  if(!modes.includes(mode as typeof modes[number])||!duration||!Number.isInteger(duration)||duration<1||duration>120)throw new ApiError("Invalid timer duration.");
  return tx.focusSession.create({data:{userId,mode:mode!,duration,remaining:duration*60,status:"running",deadline:new Date(Date.now()+duration*60000)}});
 }
 if(action==="finish")return {ok:true};
 if(!current)throw new ApiError("No ongoing session.");
 if(action==="reset")return tx.focusSession.update({where:{id:current.id},data:{status:"cancelled",deadline:null}});
 if(action==="pause"&&current.status==="running"){const remaining=Math.max(1,Math.ceil((current.deadline!.getTime()-Date.now())/1000));return tx.focusSession.update({where:{id:current.id},data:{status:"paused",deadline:null,remaining}});}
 if(action==="resume"&&current.status==="paused")return tx.focusSession.update({where:{id:current.id},data:{status:"running",deadline:new Date(Date.now()+current.remaining*1000)}});
 throw new ApiError("Invalid timer action.");
 });
}
