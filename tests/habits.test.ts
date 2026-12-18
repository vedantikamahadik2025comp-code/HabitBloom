import {test} from "node:test";
import assert from "node:assert/strict";
import {db} from "../lib/db";
import {createHabit,updateHabit,archiveHabit,setCompletion,scheduled} from "../lib/habits";
import {localDate} from "../lib/dates";
test("habit CRUD, completion uniqueness, undo, ownership and schedule",async()=>{
 const a=await db.user.create({data:{name:"Test A",email:crypto.randomUUID()+"@example.test",passwordHash:"not-a-real-password"}});
 const b=await db.user.create({data:{name:"Test B",email:crypto.randomUUID()+"@example.test",passwordHash:"not-a-real-password"}});
 const zone="UTC",today=localDate(zone);
 try{
 const input={name:"Reading",category:"Education",dailyTarget:10};
 const h=await createHabit(a.id,input);assert.equal(h.plant?.species,"Sunflower");
 await assert.rejects(updateHabit(b.id,h.id,input),/not found/);
 assert.equal((await updateHabit(a.id,h.id,{...input,name:"Read 10 pages"})).name,"Read 10 pages");
 assert.equal((await setCompletion(a.id,h.id,true,today,zone)).changed,true);
 assert.equal((await setCompletion(a.id,h.id,true,today,zone)).changed,false);
 assert.equal(await db.habitCompletion.count({where:{habitId:h.id}}),1);
 await assert.rejects(setCompletion(b.id,h.id,false,today,zone),/not found/);
 assert.equal((await setCompletion(a.id,h.id,false,today,zone)).changed,true);
 assert.equal(await db.habitCompletion.count({where:{habitId:h.id}}),0);
 assert.equal(scheduled({active:true,schedule:"CUSTOM",weekdays:[1]},"2026-12-20"),false);
 await assert.rejects(archiveHabit(b.id,h.id),/not found/);
 await archiveHabit(a.id,h.id);
 assert.equal((await db.habit.findUniqueOrThrow({where:{id:h.id}})).active,false);
 }finally{await db.user.deleteMany({where:{id:{in:[a.id,b.id]}}});await db.$disconnect();}
});
