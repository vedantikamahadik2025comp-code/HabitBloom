import assert from "node:assert/strict";
import { PrismaClient } from "@prisma/client";
const db=new PrismaClient();
const base=process.env.APP_URL||"http://localhost:3000";
const emails=[crypto.randomUUID()+"@example.test",crypto.randomUUID()+"@example.test"];
const password="habitbloom-test-only";
async function post(path,body,cookie=""){
 const res=await fetch(base+path,{method:"POST",headers:{"Content-Type":"application/json",Origin:base,Cookie:cookie},body:JSON.stringify(body)});
 return {status:res.status,data:await res.json(),cookie:res.headers.get("set-cookie")?.split(";")[0]};
}
async function page(path,cookie="",expect=200,match){
 const res=await fetch(base+path,{headers:{Cookie:cookie},redirect:"manual"});
 assert.equal(res.status,expect,path+" status");
 if(match)assert.ok((await res.text()).includes(match),path+" content");
}
try{
 await page("/", "", 200, "Grow into");
 await page("/dashboard","",307);
 const reg=await post("/api/auth/register",{name:"Smoke Gardener",email:emails[0],password,timezone:"Asia/Kolkata"});
 assert.equal(reg.status,201);assert.ok(reg.cookie);const a=reg.cookie;
 const bReg=await post("/api/auth/register",{name:"Other Gardener",email:emails[1],password,timezone:"Asia/Kolkata"});assert.equal(bReg.status,201);const b=bReg.cookie;
 const h=await post("/api/data/habits",{action:"create",data:{name:"Read 10 pages",category:"Education",dailyTarget:10}},a);assert.equal(h.status,201);
 assert.equal((await post("/api/data/habits",{action:"complete",id:h.data.id,done:true},b)).status,404);
 const complete=await post("/api/data/habits",{action:"complete",id:h.data.id,done:true},a);assert.equal(complete.status,200);assert.equal(complete.data.changed,true);
 assert.equal((await post("/api/data/habits",{action:"complete",id:h.data.id,done:true},a)).data.changed,false);
 assert.equal((await post("/api/data/garden",{action:"water",id:h.data.id},a)).status,200);
 const journal=await post("/api/data/journal",{action:"save",data:{date:new Date().toISOString().slice(0,10),title:"A private day",content:"A little progress.",mood:"happy"}},a);assert.equal(journal.status,200);
 assert.equal((await post("/api/data/journal",{action:"delete",id:journal.data.id},b)).status,404);
 assert.equal((await post("/api/data/settings",{theme:"dark",timezone:"Asia/Kolkata",notifications:true,focusMinutes:25,shortMinutes:5,longMinutes:15},a)).status,200);
 assert.equal((await post("/api/data/focus",{action:"start",mode:"focus",duration:1},a)).status,200);
 assert.equal((await post("/api/data/focus",{action:"pause"},a)).status,200);
 assert.equal((await post("/api/data/focus",{action:"resume"},a)).status,200);
 assert.equal((await post("/api/data/focus",{action:"reset"},a)).status,200);
 for(const path of ["/dashboard","/habits","/garden","/calendar","/analytics","/achievements","/challenges","/journal","/focus","/profile","/settings","/notifications"])await page(path,a);
 await page("/habits",a,200,"Read 10 pages");await page("/journal",a,200,"A private day");
 assert.equal((await post("/api/auth/logout",{},a)).status,200);await page("/dashboard",a,307);
 const login=await post("/api/auth/login",{email:emails[0],password});assert.equal(login.status,200);await page("/habits",login.cookie,200,"Read 10 pages");
 const csrf=await fetch(base+"/api/data/habits",{method:"POST",headers:{"Content-Type":"application/json",Origin:"https://example.test",Cookie:login.cookie},body:JSON.stringify({action:"archive",id:h.data.id})});
 assert.equal(csrf.status,403);
 console.log("HTTP smoke test passed: registration, auth, all 12 protected pages, persistence, data ownership, habit/garden/journal/focus/settings actions, logout and origin protection.");
}finally{await db.user.deleteMany({where:{email:{in:emails}}});await db.$disconnect();}
