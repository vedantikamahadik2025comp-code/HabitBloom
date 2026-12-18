import { db } from "./db";
import { addDays, weekStart } from "./dates";
import { XP_REWARD } from "./ledger";
import type { Prisma } from "@prisma/client";
type Record = {date:string;category:string};
export function streaks(dates:string[],today:string){
 const all=[...new Set(dates.filter(d=>d<=today))].sort();let longest=0,run=0,last="";
 for(const d of all){run=last&&addDays(last,1)===d?run+1:1;longest=Math.max(longest,run);last=d;}
 let day=all.includes(today)?today:addDays(today,-1),current=0;const set=new Set(all);
 while(set.has(day)){current++;day=addDays(day,-1);}
 return {current,longest};
}
export const achievements=[
 {id:"seedling",title:"Seedling",description:"Complete a habit on 3 consecutive days.",threshold:3,icon:"🌱",kind:"streak"},
 {id:"bloom",title:"Bloom",description:"Maintain a 7-day activity streak.",threshold:7,icon:"🌼",kind:"streak"},
 {id:"master",title:"Garden Master",description:"Maintain a 30-day activity streak.",threshold:30,icon:"🏵️",kind:"streak"},
 {id:"legend",title:"Legendary Gardener",description:"Maintain a 100-day activity streak.",threshold:100,icon:"🏆",kind:"streak"},
 {id:"first",title:"First Seed",description:"Complete your first habit.",threshold:1,icon:"🌰",kind:"count"},
 {id:"ten",title:"Growing Strong",description:"Complete 10 habits.",threshold:10,icon:"🌿",kind:"count"},
 {id:"hundred",title:"Flourishing",description:"Complete 100 habits.",threshold:100,icon:"🌻",kind:"count"}
];
export function challengesFor(today:string){
 const startDate=weekStart(today),endDate=addDays(startDate,6);
 return [
  {key:"ten",title:"Little things add up",description:"Complete 10 habits this week.",kind:"count",category:null,target:10,rewardXp:50},
  {key:"learn",title:"Keep learning",description:"Complete an Education habit on 7 distinct days.",kind:"days",category:"Education",target:7,rewardXp:70},
  {key:"move",title:"Move and bloom",description:"Complete a Fitness habit on 4 distinct days.",kind:"days",category:"Fitness",target:4,rewardXp:40},
  {key:"mindful",title:"Mindful mornings",description:"Complete a Spirituality habit on 5 distinct days.",kind:"days",category:"Spirituality",target:5,rewardXp:50},
 ].map(({key,...c})=>({id:startDate+"-"+key,...c,startDate,endDate}));
}
export function challengeProgress(c:{category:string|null;kind:string;startDate:string;endDate:string},records:Record[]){
 const matches=records.filter(r=>r.date>=c.startDate&&r.date<=c.endDate&&(!c.category||r.category===c.category));
 return c.kind==="days"?new Set(matches.map(r=>r.date)).size:matches.length;
}
async function getRecords(tx:Prisma.TransactionClient,userId:string):Promise<Record[]>{
 return (await tx.habitCompletion.findMany({where:{habit:{userId}},select:{date:true,category:true}})).map(c=>({date:c.date,category:c.category}));
}
async function notify(tx:Prisma.TransactionClient,userId:string,title:string,message:string){
 const pref=await tx.userPreference.findUnique({where:{userId}});
 if(pref?.notifications===false)return;
 if(!await tx.notification.findFirst({where:{userId,title,message}}))await tx.notification.create({data:{userId,title,message}});
}
export async function syncRewards(tx:Prisma.TransactionClient,userId:string,today:string){
 const records=await getRecords(tx,userId),streak=streaks(records.map(r=>r.date),today);
 for(const item of achievements){
  await tx.achievement.upsert({where:{id:item.id},create:item,update:item});
  const earned=(item.kind==="streak"?streak.longest:records.length)>=item.threshold;
  const existing=await tx.userAchievement.findUnique({where:{userId_achievementId:{userId,achievementId:item.id}}});
  if(earned&&!existing){await tx.userAchievement.create({data:{userId,achievementId:item.id}});await notify(tx,userId,"Achievement unlocked",item.title+" — "+item.description);}
  if(!earned&&existing)await tx.userAchievement.delete({where:{userId_achievementId:{userId,achievementId:item.id}}});
 }
 for(const item of challengesFor(today)){
  await tx.weeklyChallenge.upsert({where:{id:item.id},create:item,update:item});
  const earned=challengeProgress(item,records)>=item.target;
  const existing=await tx.userChallenge.findUnique({where:{userId_challengeId:{userId,challengeId:item.id}}});
  if(earned&&!existing){await tx.userChallenge.create({data:{userId,challengeId:item.id}});await notify(tx,userId,"Challenge complete",item.title+" • "+item.startDate);}
  if(!earned&&existing)await tx.userChallenge.delete({where:{userId_challengeId:{userId,challengeId:item.id}}});
 }
}
export async function rewardsData(userId:string,today:string){
 const [records,unlocks,completed]=await Promise.all([getRecords(db,userId),db.userAchievement.findMany({where:{userId}}),db.userChallenge.findMany({where:{userId},include:{challenge:true}})]);
 const streak=streaks(records.map(r=>r.date),today);
 const xp=records.length*XP_REWARD+completed.reduce((total,c)=>total+c.challenge.rewardXp,0);
 return {xp,level:Math.floor(xp/200)+1,nextLevel:200-xp%200,...streak,total:records.length,
  achievements:achievements.map(a=>({...a,progress:Math.min(a.threshold,a.kind==="streak"?streak.longest:records.length),unlockedAt:unlocks.find(x=>x.achievementId===a.id)?.unlockedAt.toISOString()||null})),
  challenges:challengesFor(today).map(c=>({...c,progress:Math.min(c.target,challengeProgress(c,records)),completed:completed.some(x=>x.challengeId===c.id)})),
  pastChallenges:completed.filter(c=>c.challenge.endDate<weekStart(today)).map(c=>({title:c.challenge.title,date:c.completedAt.toISOString().slice(0,10),xp:c.challenge.rewardXp}))};
}
