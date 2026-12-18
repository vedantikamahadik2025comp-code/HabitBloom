import {test} from "node:test";
import assert from "node:assert/strict";
import {db} from "../lib/db";
import {createHabit,setCompletion} from "../lib/habits";
import {gardenData,waterPlant,growth} from "../lib/garden";
import {localDate} from "../lib/dates";
test("garden rewards, persistence, watering and reversal",async()=>{
 const user=await db.user.create({data:{name:"Test garden",email:crypto.randomUUID()+"@example.test",passwordHash:"test"}});const day=localDate();
 try{
 const h=await createHabit(user.id,{name:"Read",category:"Education"});
 await setCompletion(user.id,h.id,true,day,"UTC");await setCompletion(user.id,h.id,true,day,"UTC");
 let garden=await gardenData(user.id);assert.equal(garden.water,3);assert.equal(garden.plants[0].stage,1);assert.equal(garden.points,10);
 await waterPlant(user.id,h.id,day);await assert.rejects(waterPlant(user.id,h.id,day),/already/);
 garden=await gardenData(user.id);assert.equal(garden.water,2);assert.equal(garden.points,12);
 await setCompletion(user.id,h.id,false,day,"UTC");
 garden=await gardenData(user.id);assert.equal(garden.water,0);assert.equal(garden.points,0);
 assert.equal(growth(0,100).stage,0);
 }finally{await db.user.delete({where:{id:user.id}});await db.$disconnect();}
});
