import {test} from "node:test";
import assert from "node:assert/strict";
import {db} from "../lib/db";
import {saveJournal,deleteJournal} from "../lib/journal";
import {focusAction,focusData} from "../lib/focus";
import {analytics} from "../lib/analytics";
import {localDate,addDays} from "../lib/dates";
test("journal ownership, timer state and calendar analytics",async()=>{
 const user=await db.user.create({data:{name:"Test focus",email:crypto.randomUUID()+"@example.test",passwordHash:"test"}});
 const today=localDate();
 try{
 const j=await saveJournal(user.id,{title:"Reflection",content:"Read 10 pages.",date:today,mood:"calm"});
 await assert.rejects(saveJournal("someone-else",{title:"Oops",content:"Private",date:today},j.id),/not found/);
 assert.equal((await saveJournal(user.id,{title:"Updated",content:"Learned.",date:today},j.id)).title,"Updated");
 await deleteJournal(user.id,j.id);
 await focusAction(user.id,"start","focus",1);assert.equal((await focusData(user.id)).active?.status,"running");
 await focusAction(user.id,"pause");assert.equal((await focusData(user.id)).active?.status,"paused");
 await focusAction(user.id,"resume");const id=(await focusData(user.id)).active!.id;
 await db.focusSession.update({where:{id},data:{deadline:new Date(Date.now()-1000)}});
 const data=await focusData(user.id);assert.equal(data.active,null);assert.equal(data.history.length,1);
 const stats=analytics([{id:"test",name:"Read",active:true,schedule:"DAILY",weekdays:[],weeklyTarget:3,createdAt:new Date(addDays(today,-1)+"T00:00:00Z"),completions:[{date:today}]}],today,"UTC");
 assert.equal(stats.today.percent,100);assert.equal(stats.total,1);assert.equal(stats.heatmap.at(-1)?.count,1);
 }finally{await db.user.delete({where:{id:user.id}});await db.$disconnect();}
});
