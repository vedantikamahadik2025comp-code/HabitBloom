import {test} from "node:test";
import assert from "node:assert/strict";
import {db} from "../lib/db";
import {updatePreferences,updateProfile,markNotificationsRead} from "../lib/preferences";
test("profile, personal settings and notification isolation",async()=>{
 const a=await db.user.create({data:{name:"A",email:crypto.randomUUID()+"@example.test",passwordHash:"test"}});
 const b=await db.user.create({data:{name:"B",email:crypto.randomUUID()+"@example.test",passwordHash:"test"}});
 try{
 const settings={theme:"dark",timezone:"Asia/Kolkata",notifications:false,focusMinutes:45,shortMinutes:5,longMinutes:15};
 await updatePreferences(a.id,settings);assert.equal((await db.userPreference.findUnique({where:{userId:a.id}}))?.theme,"dark");
 assert.equal((await updateProfile(a.id,{name:"New name"})).name,"New name");
 const n=await db.notification.create({data:{userId:b.id,title:"Private",message:"B"}});
 await markNotificationsRead(a.id);assert.equal((await db.notification.findUnique({where:{id:n.id}}))?.readAt,null);
 }finally{await db.user.deleteMany({where:{id:{in:[a.id,b.id]}}});await db.$disconnect();}
});
