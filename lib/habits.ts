import { z } from "zod";
import { db } from "./db";
import { ApiError } from "./http";
import { weekday,localDate } from "./dates";
import { scheduleAt } from "./schedule";
import { syncRewards } from "./rewards";
import { lockUser, completionWater } from "./ledger";
export const categories=["Health","Fitness","Education","Spirituality","Productivity","Personal Growth"] as const;
export const colors=["#83AD91","#D8A96D","#B9A2D8","#E4A3AA","#8AB8CD","#E1C86F"] as const;
export const speciesByCategory:Record<string,string>={Health:"Tulip",Fitness:"Rose",Education:"Sunflower",Spirituality:"Lotus",Productivity:"Cherry Blossom","Personal Growth":"Daisy"};
export const habitSchema=z.object({name:z.string().trim().min(1).max(80),description:z.string().trim().max(500).default(""),category:z.enum(categories),color:z.enum(colors).default(colors[0]),icon:z.enum(["sprout","book","dumbbell","droplet","heart","sun","target","coffee"]).default("sprout"),schedule:z.enum(["DAILY","WEEKDAYS","WEEKLY","CUSTOM"]).default("DAILY"),weekdays:z.array(z.number().int().min(0).max(6)).max(7).default([0,1,2,3,4,5,6]),weeklyTarget:z.number().int().min(1).max(7).default(3),dailyTarget:z.number().int().min(1).max(1000).default(1),active:z.boolean().default(true)}).refine(h=>!["WEEKDAYS","CUSTOM"].includes(h.schedule)||h.weekdays.length>0,{message:"Choose at least one weekday."});
export function scheduled(h:{schedule:string;weekdays:number[];active:boolean;createdAt?:Date},day:string,zone="UTC"){return h.active&&(!h.createdAt||day>=localDate(zone,h.createdAt))&&(h.schedule==="DAILY"||h.schedule==="WEEKLY"||h.weekdays.includes(weekday(day)));}
export async function createHabit(userId:string,input:unknown,zone="UTC"){
 const data=habitSchema.parse(input);return db.habit.create({data:{...data,weekdays:[...new Set(data.weekdays)],userId,plant:{create:{species:speciesByCategory[data.category]}},scheduleHistory:{create:{effectiveDate:localDate(zone),active:data.active,schedule:data.schedule,weekdays:data.weekdays,weeklyTarget:data.weeklyTarget}}},include:{plant:true,completions:true}});
}
export async function updateHabit(userId:string,id:string,input:unknown,zone="UTC"){
 const data=habitSchema.parse(input);return db.$transaction(async tx=>{
 await lockUser(tx,userId);const result=await tx.habit.updateMany({where:{id,userId},data:{...data,weekdays:[...new Set(data.weekdays)]}});
 if(!result.count)throw new ApiError("Habit not found.",404);
 const effectiveDate=localDate(zone),snapshot={active:data.active,schedule:data.schedule,weekdays:data.weekdays,weeklyTarget:data.weeklyTarget};
 await tx.habitSchedule.upsert({where:{habitId_effectiveDate:{habitId:id,effectiveDate}},create:{habitId:id,effectiveDate,...snapshot},update:snapshot});
 return tx.habit.findFirstOrThrow({where:{id,userId}});
 });
}
export async function archiveHabit(userId:string,id:string,zone="UTC"){
 return db.$transaction(async tx=>{await lockUser(tx,userId);const habit=await tx.habit.findFirst({where:{id,userId}});if(!habit)throw new ApiError("Habit not found.",404);
 await tx.habit.update({where:{id},data:{active:false}});
 const effectiveDate=localDate(zone),snapshot={active:false,schedule:habit.schedule,weekdays:habit.weekdays,weeklyTarget:habit.weeklyTarget};
 await tx.habitSchedule.upsert({where:{habitId_effectiveDate:{habitId:id,effectiveDate}},create:{habitId:id,effectiveDate,...snapshot},update:snapshot});
 });
}
export async function setCompletion(userId:string,id:string,done:boolean,date:string,zone:string){
 return db.$transaction(async tx=>{
  await lockUser(tx,userId);
  const habit=await tx.habit.findFirst({where:{id,userId},include:{scheduleHistory:true}});
  if(!habit)throw new ApiError("Habit not found.",404);
  if(date!==localDate(zone))throw new ApiError("Only today's habits may be changed.");
  if(done&&!scheduled({...habit,...scheduleAt(habit,date)},date,zone))throw new ApiError("This habit isn't scheduled today.");
  const existing=await tx.habitCompletion.findUnique({where:{habitId_date:{habitId:id,date}}});
  if(done&&!existing)await tx.habitCompletion.create({data:{habitId:id,date,amount:habit.dailyTarget,category:habit.category}});
  if(!done&&existing)await tx.habitCompletion.delete({where:{id:existing.id}});
  if(done&&!existing||!done&&existing){await completionWater(tx,userId,id,date,done);await syncRewards(tx,userId,date);}
  return {changed:done?!existing:!!existing,done};
 });
}
