import {test} from "node:test";
import assert from "node:assert/strict";
import {db} from "../lib/db";
import {createHabit,setCompletion} from "../lib/habits";
import {streaks,rewardsData,syncRewards,challengeProgress,challengesFor} from "../lib/rewards";
import {localDate,addDays} from "../lib/dates";
test("streaks, XP, achievements, challenge rewards calculated from records",async()=>{
 const today=localDate();assert.deepEqual(streaks([today,addDays(today,-1),addDays(today,-2)],today),{current:3,longest:3});
 const user=await db.user.create({data:{name:"Rewards test",email:crypto.randomUUID()+"@example.test",passwordHash:"test"}});
 try {
 const h=await createHabit(user.id,{name:"Study",category:"Education"});
 await setCompletion(user.id,h.id,true,today,"UTC");let r=await rewardsData(user.id,today);assert.equal(r.xp,20);assert.ok(r.achievements.find(a=>a.id==="first")?.unlockedAt);
 for(let i=1;i<=2;i++)await db.habitCompletion.create({data:{habitId:h.id,date:addDays(today,-i)}});
 await db.$transaction(tx=>syncRewards(tx,user.id,today));r=await rewardsData(user.id,today);assert.equal(r.longest,3);assert.ok(r.achievements.find(a=>a.id==="seedling")?.unlockedAt);
 const c=challengesFor(today)[0];assert.equal(challengeProgress(c,Array.from({length:10},()=>({date:today,category:"Education"}))),10);
 }finally{await db.user.delete({where:{id:user.id}});await db.$disconnect();}
});
