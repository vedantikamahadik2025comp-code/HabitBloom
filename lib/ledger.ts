import {ApiError} from "./http";
import type {Prisma} from "@prisma/client";
export async function lockUser(tx:Prisma.TransactionClient,userId:string){await tx.$queryRaw`SELECT id FROM "User" WHERE id=${userId} FOR UPDATE`;}
export const WATER_REWARD=3;
export const XP_REWARD=20;
export async function balance(tx:Prisma.TransactionClient,userId:string){return (await tx.waterTransaction.aggregate({where:{userId},_sum:{amount:true}}))._sum.amount||0;}
export async function completionWater(tx:Prisma.TransactionClient,userId:string,habitId:string,date:string,done:boolean){
 if(!done){
  let available=await balance(tx,userId);
  if(available<WATER_REWARD){
   const waterings=await tx.waterTransaction.findMany({where:{userId,source:"water"},orderBy:{createdAt:"desc"}});
   for(const w of waterings){
    if(available>=WATER_REWARD)break;
    const refund=await tx.waterTransaction.findUnique({where:{uniqueKey:"refund:"+w.id}});
    if(!refund){await tx.waterTransaction.create({data:{userId,habitId:w.habitId,date,source:"refund",amount:-w.amount,uniqueKey:"refund:"+w.id}});available-=w.amount;}
   }
  }
  if(available<WATER_REWARD)throw new ApiError("Unable to reverse this reward.");
 }
 await tx.waterTransaction.create({data:{userId,habitId,date,source:done?"earned":"undo",amount:done?WATER_REWARD:-WATER_REWARD,uniqueKey:crypto.randomUUID()}});
}
